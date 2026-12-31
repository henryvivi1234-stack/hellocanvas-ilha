import UIKit
import WebKit
import Photos

let site: URL = {
    #if targetEnvironment(simulator)
    if let u = ProcessInfo.processInfo.environment["HC_SITE"].flatMap(URL.init(string:)) { return u }
    #endif
    return URL(string: "https://hellocanvas-2.vercel.app/")!
}()
/// O site e protegido pelo login da Vercel. So estas paginas de entrada abrem dentro do app.
let entradas = ["vercel.com", "github.com", "gitlab.com", "bitbucket.org", "google.com", "apple.com"]
let fundo = UIColor(red: 7 / 255, green: 6 / 255, blue: 12 / 255, alpha: 1)
let rosa = UIColor(red: 197 / 255, green: 61 / 255, blue: 251 / 255, alpha: 1)

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.overrideUserInterfaceStyle = .dark
        w.backgroundColor = fundo
        w.rootViewController = Tela()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

/// O WebKit guarda uma referencia forte a quem recebe as mensagens; esta ponte evita o ciclo.
final class Recado: NSObject, WKScriptMessageHandler {
    weak var tela: Tela?
    init(_ tela: Tela) { self.tela = tela }
    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "ilha" {
            if message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.host == site.host, let corpo = message.body as? [String: Any] { Ilha.unica.acompanhar(corpo) }
            return
        }
        guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.host == site.host,
              let corpo = message.body as? [String: Any], let texto = corpo["dados"] as? String,
              let dados = Data(base64Encoded: texto), UIImage(data: dados) != nil else {
            #if targetEnvironment(simulator)
            tela?.anotar("recado recusado: \(message.frameInfo.securityOrigin.host)", em: "falhas.txt")
            #endif
            tela?.avisar(false)
            return
        }
        tela?.salvar(dados, tipo: corpo["tipo"] as? String ?? "")
    }
}

final class Tela: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var web: WKWebView!
    private let aviso = UIStackView()
    private let faixa = UIView()
    private let abertura = UIView()
    private var inicio = Date()

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = fundo

        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.userContentController.add(Recado(self), name: "salvar")
        config.userContentController.add(Recado(self), name: "ilha")
        config.userContentController.addUserScript(WKUserScript(source: preparo() + texto("ponte.js"), injectionTime: .atDocumentStart, forMainFrameOnly: true))

        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = fundo
        web.scrollView.backgroundColor = fundo
        web.scrollView.keyboardDismissMode = .interactive
        web.allowsBackForwardNavigationGestures = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        faixa.isHidden = true
        let coluna = UIStackView(arrangedSubviews: [faixa, web])
        coluna.axis = .vertical
        coluna.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(coluna)

        let recado = UILabel()
        recado.text = "Entre com a sua conta da Vercel para abrir o HelloCanvas. É só na primeira vez. Prefira entrar com e-mail."
        recado.font = .systemFont(ofSize: 15, weight: .medium)
        recado.textColor = .white
        recado.numberOfLines = 0
        recado.translatesAutoresizingMaskIntoConstraints = false
        faixa.addSubview(recado)
        NSLayoutConstraint.activate([
            recado.topAnchor.constraint(equalTo: faixa.topAnchor, constant: 10),
            recado.bottomAnchor.constraint(equalTo: faixa.bottomAnchor, constant: -12),
            recado.leadingAnchor.constraint(equalTo: faixa.leadingAnchor, constant: 18),
            recado.trailingAnchor.constraint(equalTo: faixa.trailingAnchor, constant: -18)
        ])

        let titulo = UILabel()
        titulo.text = "Sem conexão"
        titulo.font = .systemFont(ofSize: 22, weight: .semibold)
        titulo.textColor = .white
        let texto = UILabel()
        texto.text = "Não consegui abrir o HelloCanvas.\nConfira a internet do iPhone."
        texto.font = .systemFont(ofSize: 16)
        texto.textColor = .lightGray
        texto.numberOfLines = 0
        texto.textAlignment = .center
        let botao = UIButton(type: .system)
        botao.setTitle("Tentar de novo", for: .normal)
        botao.titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)
        botao.setTitleColor(.white, for: .normal)
        botao.backgroundColor = rosa
        botao.layer.cornerRadius = 14
        botao.addTarget(self, action: #selector(recarregar), for: .touchUpInside)
        botao.widthAnchor.constraint(equalToConstant: 200).isActive = true
        botao.heightAnchor.constraint(equalToConstant: 50).isActive = true
        [titulo, texto, botao].forEach(aviso.addArrangedSubview)
        aviso.axis = .vertical
        aviso.alignment = .center
        aviso.spacing = 18
        aviso.isHidden = true
        aviso.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(aviso)

        let area = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            coluna.topAnchor.constraint(equalTo: area.topAnchor),
            coluna.leadingAnchor.constraint(equalTo: area.leadingAnchor),
            coluna.trailingAnchor.constraint(equalTo: area.trailingAnchor),
            coluna.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            aviso.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            aviso.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            aviso.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, constant: -48)
        ])
        montarAbertura()
        recarregar()
    }

    // MARK: abertura

    /// Desenhada pelo proprio app, porque dentro do LiveContainer a tela de abertura do iOS pode nao aparecer.
    private func montarAbertura() {
        abertura.backgroundColor = UIColor(named: "Fundo") ?? .black
        abertura.frame = view.bounds
        abertura.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        abertura.isAccessibilityElement = true
        abertura.accessibilityLabel = "HelloCanvas"
        let logo = UIImageView(image: UIImage(named: "Logo"))
        logo.translatesAutoresizingMaskIntoConstraints = false
        abertura.addSubview(logo)
        view.addSubview(abertura)
        NSLayoutConstraint.activate([
            logo.centerXAnchor.constraint(equalTo: abertura.centerXAnchor),
            logo.centerYAnchor.constraint(equalTo: abertura.centerYAnchor)
        ])
        inicio = Date()
        // Rede de seguranca. Antes disso, o logo e melhor que uma tela vazia.
        DispatchQueue.main.asyncAfter(deadline: .now() + 25) { self.fecharAbertura("limite") }
    }

    /// "Carregou" ainda nao e "apareceu": espera a interface ser desenhada para o logo virar a tela direto, sem um vazio no meio.
    private func esperarDesenho() {
        guard abertura.superview != nil else { return }
        let js = """
        for(let i=0;i<40&&window.HC_APP&&!document.querySelector('.topo');i++)await new Promise(r=>setTimeout(r,50));
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        """
        web.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { _ in
            self.web.takeSnapshot(with: nil) { _, _ in self.fecharAbertura("desenhou") }
        }
    }

    /// Some quando a pagina esta pronta, mas o logo fica pelo menos 0,9 s na tela.
    private func fecharAbertura(_ motivo: String) {
        guard abertura.superview != nil, abertura.isUserInteractionEnabled else { return }
        abertura.isUserInteractionEnabled = false
        #if targetEnvironment(simulator)
        anotar("abertura: \(motivo) em \(Date().timeIntervalSince(inicio)) s", em: "abertura.txt")
        #endif
        UIView.animate(withDuration: 0.25, delay: max(0, 0.9 - Date().timeIntervalSince(inicio)), options: .curveEaseInOut, animations: {
            self.abertura.alpha = 0
        }, completion: { _ in self.abertura.removeFromSuperview() })
    }

    private func texto(_ nome: String) -> String {
        guard let url = Bundle.main.url(forResource: nome, withExtension: nil) else { return "" }
        return (try? String(contentsOf: url, encoding: .utf8)) ?? ""
    }

    /// Entrega para a pagina as miniaturas dos estilos, a marca e a copia da interface que veio no app.
    private func preparo() -> String {
        func imagem(_ url: URL, _ tipo: String) -> String? {
            (try? Data(contentsOf: url)).map { "data:image/\(tipo);base64," + $0.base64EncodedString() }
        }
        var estilos: [String: String] = [:]
        for url in Bundle.main.urls(forResourcesWithExtension: "jpg", subdirectory: "estilos") ?? [] {
            estilos[url.deletingPathExtension().lastPathComponent] = imagem(url, "jpeg")
        }
        let endereco = (site.host ?? "") + (site.port.map { ":\($0)" } ?? "")
        let marca = Bundle.main.url(forResource: "marca", withExtension: "png").flatMap { imagem($0, "png") } ?? ""
        let tudo: [String: Any] = ["e": estilos, "m": marca, "v": texto("movel.js")]
        guard let json = try? JSONSerialization.data(withJSONObject: tudo), let corpo = String(data: json, encoding: .utf8) else { return "" }
        return "(()=>{if(location.host!=='\(endereco)')return;window.HC_APP=1;const d=\(corpo);window.HC_ESTILOS=d.e;window.HC_MARCA=d.m;window.HC_VISUAL=d.v})();\n"
    }

    private var tentativas = 0
    #if targetEnvironment(simulator)
    private let limite = 8
    #else
    private let limite = 2
    #endif

    @objc private func recarregar() {
        tentativas = 0
        carregar()
    }

    private func carregar() {
        aviso.isHidden = true
        web.load(URLRequest(url: site, cachePolicy: .reloadRevalidatingCacheData, timeoutInterval: 30))
    }

    // MARK: navegacao

    func webView(_ w: WKWebView, decidePolicyFor acao: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = acao.request.url else { return decisionHandler(.cancel) }
        let casa = url.host ?? ""
        let nosso = casa == site.host && url.scheme == site.scheme
        let entrando = url.scheme == "https" && entradas.contains { casa == $0 || casa.hasSuffix("." + $0) }
        // Do proprio site so se sai para o login por redirecionamento, nunca por um link tocado.
        let saida = w.url?.host == site.host && acao.navigationType == .linkActivated
        if acao.targetFrame?.isMainFrame == false || nosso || url.scheme == "about" || entrando && !saida {
            return decisionHandler(.allow)
        }
        if ["http", "https"].contains(url.scheme ?? ""), acao.navigationType == .linkActivated {
            UIApplication.shared.open(url)
        }
        decisionHandler(.cancel)
    }

    // Alguns logins abrem janela nova; aqui ela abre no mesmo lugar.
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for acao: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        w.load(acao.request)
        return nil
    }

    func webView(_ w: WKWebView, didCommit navigation: WKNavigation!) {
        faixa.isHidden = w.url?.host == site.host
    }

    func webView(_ w: WKWebView, didFinish navigation: WKNavigation!) {
        web.isHidden = false
        tentativas = 0
        esperarDesenho()
        #if targetEnvironment(simulator)
        if w.url?.host == site.host { teste() } else { anotar("login em \(w.url?.host ?? "?")", em: "login.txt") }
        #endif
    }

    func webView(_ w: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { falhou(error) }
    func webView(_ w: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { falhou(error) }

    private func falhou(_ error: Error) {
        let e = error as NSError
        if e.code == NSURLErrorCancelled || e.domain == "WebKitErrorDomain" && e.code == 102 { return }
        #if targetEnvironment(simulator)
        anotar("falha \(e.domain) \(e.code) \(e.localizedDescription)", em: "falhas.txt")
        #endif
        // Internet lenta ou voltando: tenta mais duas vezes sozinho antes de mostrar o aviso.
        if tentativas < limite {
            tentativas += 1
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { self.carregar() }
            return
        }
        web.isHidden = true
        aviso.isHidden = false
        fecharAbertura("sem conexao")
    }

    // O iOS fecha a pagina quando falta memoria; sem isto sobraria uma tela vazia.
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { recarregar() }

    // MARK: janelas do site (confirmar exclusao, avisos)

    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage texto: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        perguntar(texto, cancelar: false) { _ in completionHandler() }
    }

    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage texto: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        perguntar(texto, cancelar: true, completionHandler)
    }

    private func perguntar(_ texto: String, cancelar: Bool, _ fim: @escaping (Bool) -> Void) {
        guard presentedViewController == nil else { return fim(false) }
        let a = UIAlertController(title: nil, message: texto, preferredStyle: .alert)
        if cancelar { a.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in fim(false) }) }
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in fim(true) })
        present(a, animated: true)
    }

    // MARK: galeria

    func avisar(_ ok: Bool) {
        web.evaluateJavaScript("window.helloSalvo?.(\(ok))")
        UINotificationFeedbackGenerator().notificationOccurred(ok ? .success : .error)
    }

    func salvar(_ dados: Data, tipo: String) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { licenca in
            #if targetEnvironment(simulator)
            self.anotar("permissao da galeria \(licenca.rawValue)", em: "falhas.txt")
            #endif
            guard licenca == .authorized || licenca == .limited else {
                return DispatchQueue.main.async { self.compartilhar(dados, tipo: tipo) }
            }
            PHPhotoLibrary.shared().performChanges({
                PHAssetCreationRequest.forAsset().addResource(with: .photo, data: dados, options: nil)
            }) { ok, erro in
                DispatchQueue.main.async {
                    if let erro = erro { NSLog("HelloCanvas galeria: %@", erro.localizedDescription) }
                    ok ? self.avisar(true) : self.compartilhar(dados, tipo: tipo)
                }
            }
        }
    }

    /// Sem permissao para a galeria, abre a folha de compartilhar: da para salvar em Arquivos ou mandar para alguem.
    private func compartilhar(_ dados: Data, tipo: String) {
        let arquivo = FileManager.default.temporaryDirectory.appendingPathComponent("HelloCanvas." + (tipo.contains("png") ? "png" : "jpg"))
        guard presentedViewController == nil, (try? dados.write(to: arquivo)) != nil else { return avisar(false) }
        let folha = UIActivityViewController(activityItems: [arquivo], applicationActivities: nil)
        folha.popoverPresentationController?.sourceView = view
        folha.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.maxY - 60, width: 1, height: 1)
        folha.completionWithItemsHandler = { _, ok, _, _ in self.avisar(ok) }
        present(folha, animated: true)
    }

    #if targetEnvironment(simulator)
    /// So no simulador da montagem: salva um desenho pequeno para provar o caminho inteiro.
    private func teste() {
        if let pc = ProcessInfo.processInfo.environment["HC_ILHA"] {
            web.evaluateJavaScript("fetch('\(pc)/v1/jobs',{method:'POST',headers:{Authorization:'Bearer '+'x'.repeat(20)}});0")
        }
        guard ProcessInfo.processInfo.environment["HC_TESTE"] == "1" else { return }
        let js = """
        const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').fillRect(0,0,64,64);
        const u=URL.createObjectURL(await new Promise(r=>c.toBlob(r)));
        const s=document.getElementById('save'),passos=[];new MutationObserver(()=>passos.push(s.textContent)).observe(s,{childList:true});window.addEventListener('click',e=>passos.push('clique '+e.target.id+' '+e.defaultPrevented),true);window.addEventListener('error',e=>passos.push(e.message));s.hidden=false;s.textContent='Pronto · teste';s.href=u;
        await new Promise(r=>setTimeout(r,300));s.click();
        for(let i=0;i<240;i++){await new Promise(r=>setTimeout(r,250));if(/Salvo|Falhou/.test(s.textContent))break}
        document.querySelector('[data-t=Criar]')?.click();
        return document.title+' | app='+document.documentElement.classList.contains('app')+' | estilos='+document.querySelectorAll('#estilos button').length+' | '+s.textContent+' | '+passos.join(' > ')+' | HC='+window.HC_APP+' salvo='+typeof window.helloSalvo
        """
        web.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { r in
            self.anotar(String(describing: r), em: "resultado.txt")
        }
    }

    func anotar(_ texto: String, em nome: String) {
        let arquivo = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent(nome)
        let antes = (try? String(contentsOf: arquivo, encoding: .utf8)) ?? ""
        try? (antes + "\(Date()) \(texto)\n").write(to: arquivo, atomically: true, encoding: .utf8)
    }
    #endif
}
