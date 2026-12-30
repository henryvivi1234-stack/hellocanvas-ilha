import BackgroundTasks
import UIKit
import UserNotifications

/// Ilha Dinamica: acompanha os pedidos na ponte do PC com o app em segundo plano (tarefa continua do iOS 26).
/// Parar pela Ilha so para de acompanhar: o iOS usa o mesmo aviso quando ele mesmo encerra a tarefa, entao a imagem nunca e cancelada por aqui.
@MainActor
final class Ilha {
    static let unica = Ilha()
    private struct Resposta: Decodable { var status: String; var percent: Double?; var left: Double?; var ahead: Int?; var error: String? }
    private struct Pedido { let id: String; var parte = 0.0; var fim: String? }
    private final class SemDesvio: NSObject, URLSessionTaskDelegate {
        func urlSession(_ s: URLSession, task: URLSessionTask, willPerformHTTPRedirection r: HTTPURLResponse, newRequest: URLRequest) async -> URLRequest? { nil }
    }
    private var pedidos = [Pedido](), largados = Set<String>()
    private var url = URL(string: "https://x.invalid")!, codigo = ""
    private var ligada = false, vivo = false, avisou = false, inicio = Date()
    private var tarefa: BGTask?
    private let sessao = URLSession(configuration: .ephemeral)

    func acompanhar(_ corpo: [String: Any]) {
        guard #available(iOS 26.0, *), let texto = corpo["url"] as? String, let u = URL(string: texto), confiavel(u),
              let c = corpo["codigo"] as? String, c.range(of: "^Bearer [\\w-]{16,}$", options: .regularExpression) != nil else { return }
        let novos = (corpo["ids"] as? [String] ?? []).filter { id in
            UUID(uuidString: id) != nil && !largados.contains(id) && !pedidos.contains { $0.id == id }
        }
        guard !novos.isEmpty else { return }
        (url, codigo) = (u, c)
        pedidos += novos.map { Pedido(id: $0) }
        if !ligada { ligar() }
    }

    private func confiavel(_ u: URL) -> Bool {
        #if targetEnvironment(simulator)
        if u.host == "127.0.0.1" { return true }
        #endif
        return u.scheme == "https" && u.host?.hasSuffix(".ts.net") == true
    }

    @available(iOS 26.0, *)
    private func ligar() {
        ligada = true
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in }
        #if targetEnvironment(simulator)
        Task { await seguir() } // o simulador nao tem tarefa continua: roda so a consulta
        #else
        guard let familia = (Bundle.main.object(forInfoDictionaryKey: "BGTaskSchedulerPermittedIdentifiers") as? [String])?.first else { return largar() }
        let id = familia.replacingOccurrences(of: "*", with: UUID().uuidString)
        var esperando = true
        let aceitou = BGTaskScheduler.shared.register(forTaskWithIdentifier: id, using: .main) { t in
            MainActor.assumeIsolated {
                guard esperando else { return t.setTaskCompleted(success: true) }
                esperando = false
                self.tarefa = t
                t.expirationHandler = { DispatchQueue.main.async { self.vivo = false } }
                Task { await self.seguir() }
            }
        }
        let pedido = BGContinuedProcessingTaskRequest(identifier: id, title: "HelloCanvas", subtitle: "Preparando")
        pedido.strategy = .fail
        guard aceitou, (try? BGTaskScheduler.shared.submit(pedido)) != nil else { return falhou() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 10) {
            guard esperando else { return }
            esperando = false
            BGTaskScheduler.shared.cancel(taskRequestWithIdentifier: id)
            self.falhou()
        }
        #endif
    }

    private func largar() {
        largados.formUnion(pedidos.map(\.id))
        pedidos = []
        ligada = false
    }

    private func falhou() {
        largar()
        guard !avisou, let tela = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow?.rootViewController }).first,
              tela.presentedViewController == nil else { return }
        avisou = true
        let a = UIAlertController(title: "A Ilha não começou", message: "A imagem continua normal no PC. No LiveContainer, abra os ajustes deste app e ligue Fix Background Processing Tasks.", preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default))
        tela.present(a, animated: true)
    }

    private func consultar(_ id: String) async -> (Int, Resposta?) {
        var r = URLRequest(url: url.appendingPathComponent("v1/jobs/" + id), cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 10)
        r.setValue(codigo, forHTTPHeaderField: "Authorization")
        guard let (dados, resposta) = try? await sessao.data(for: r, delegate: SemDesvio()) else { return (0, nil) }
        return ((resposta as? HTTPURLResponse)?.statusCode ?? 0, try? JSONDecoder().decode(Resposta.self, from: dados))
    }

    private func seguir() async {
        vivo = true
        inicio = Date()
        var feito = 0, contato = Date()
        while vivo {
            var frase = "Reconectando ao PC…"
            for k in pedidos.indices where pedidos[k].fim == nil {
                let (codigo, r) = await consultar(pedidos[k].id)
                guard vivo else { break }
                if codigo == 401 || codigo == 403 || codigo == 404 { pedidos[k].fim = "O PC não reconheceu o pedido."; contato = Date(); continue }
                guard codigo == 200, let r else { break }
                contato = Date()
                if r.status == "ok" { pedidos[k].fim = ""; continue }
                if r.status == "error" { pedidos[k].fim = r.error ?? "Erro no PC."; continue }
                pedidos[k].parte = max(pedidos[k].parte, min(0.99, (r.percent ?? 0) / 100))
                frase = descrever(r)
                if pedidos.count > 1 { frase = "Imagem \(k + 1) de \(pedidos.count) · " + frase }
                break // o PC faz uma por vez: a primeira aberta diz tudo
            }
            guard vivo, pedidos.contains(where: { $0.fim == nil }), Date().timeIntervalSince(contato) < 300 else { break }
            // O iOS encerra a tarefa se a barra parar uns 30 s. Na fila ela anda 0,01% por vez; a porcentagem escrita e sempre a do PC.
            let total = pedidos.count * 10_000
            feito = min(total - 100, max(feito + 1, pedidos.reduce(0) { $0 + ($1.fim == nil ? Int($1.parte * 10_000) : 10_000) }))
            mostrar(frase, feito, total)
            try? await Task.sleep(nanoseconds: 3_000_000_000)
        }
        await terminar()
    }

    private func descrever(_ r: Resposta) -> String {
        if r.status == "queued" { return (r.ahead ?? 0) > 0 ? "Na fila · \(r.ahead!) antes" : "Preparando" }
        guard let p = r.percent, p > 0 else { return "Preparando" }
        guard let s = r.left, s >= 1 else { return "\(Int(p))%" }
        return "\(Int(p))% · faltam cerca de " + (s < 60 ? "\(Int(s)) s" : "\(Int((s / 60).rounded())) min")
    }

    private func mostrar(_ frase: String, _ feito: Int, _ total: Int) {
        #if targetEnvironment(simulator)
        anotar("\(feito)/\(total) \(frase)")
        #endif
        guard #available(iOS 26.0, *), let t = tarefa as? BGContinuedProcessingTask else { return }
        t.progress.totalUnitCount = Int64(total)
        t.progress.completedUnitCount = Int64(feito)
        t.updateTitle("HelloCanvas", subtitle: frase)
    }

    private func terminar() async {
        let prontas = pedidos.filter { $0.fim == "" }.count, abertas = pedidos.filter { $0.fim == nil }.count
        let canceladas = pedidos.filter { $0.fim?.hasPrefix("Geração cancelada") == true }.count
        var frase = ""
        if !vivo { frase = "" } // parado na Ilha ou pelo iOS: a imagem continua no PC
        else if abertas > 0 { frase = "Perdi o contato com o PC. A imagem pode ter continuado lá." }
        else if prontas > 0 { frase = prontas == 1 ? "Sua imagem ficou pronta" : "\(prontas) imagens ficaram prontas" }
        else if canceladas == 0 { frase = "Não deu certo. Abra o app para ver." }
        if !frase.isEmpty {
            mostrar(frase, pedidos.count * 10_000, pedidos.count * 10_000)
            if UIApplication.shared.applicationState != .active {
                let aviso = UNMutableNotificationContent()
                let s = Int(Date().timeIntervalSince(inicio))
                aviso.title = frase
                aviso.body = prontas > 0 && abertas == 0 ? "Concluído em " + (s < 60 ? "\(s) s" : "\(s / 60) min \(s % 60) s") : "HelloCanvas"
                aviso.sound = .default
                try? await UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: UUID().uuidString, content: aviso, trigger: nil))
            }
        }
        // Deixa "ficou pronta" na Ilha um pouco, como um cartao de concluido; pedido novo ou volta ao app encerra antes.
        let eram = pedidos.count
        for _ in 0..<20 where !frase.isEmpty && vivo && pedidos.count == eram && UIApplication.shared.applicationState != .active {
            try? await Task.sleep(nanoseconds: 1_000_000_000)
        }
        let novos = Array(pedidos.dropFirst(eram))
        tarefa?.setTaskCompleted(success: !vivo || prontas > 0 || canceladas > 0)
        tarefa = nil
        vivo = false
        largar()
        if #available(iOS 26.0, *), !novos.isEmpty {
            largados.subtract(novos.map(\.id))
            pedidos = novos
            ligar()
        }
    }

    #if targetEnvironment(simulator)
    private func anotar(_ s: String) {
        let arquivo = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("ilha.txt")
        let antes = (try? String(contentsOf: arquivo, encoding: .utf8)) ?? ""
        try? (antes + s + "\n").write(to: arquivo, atomically: true, encoding: .utf8)
    }
    #endif
}
