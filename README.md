# NT Oliveira — Cotações (React Native / Expo)

Aplicativo mobile com tema claro/escuro, cotações ilustrativas de **Dólar (USD)**,
**Tether (USDT)**, **Bitcoin (BTC)** e **Ethereum (ETH)**, gráficos interativos,
resumo estatístico e simulador de conversão.

O visual foi mantido igual ao da versão anterior. O que foi corrigido foi a
configuração do projeto para ele rodar de fato no **Expo Go** e gerar um
**.APK** instalável no Android.

---

## 1. Estrutura do projeto

```
Mobile-I-Final/
├── App.tsx             # Aplicativo inteiro (telas, gráficos, temas)
├── index.ts            # Ponto de entrada (registerRootComponent)
├── app.json            # Configuração do Expo (nome, ícone, splash, Android/iOS)
├── eas.json            # Perfis de build (preview = APK)
├── package.json        # Dependências e scripts
├── tsconfig.json       # TypeScript
├── assets/             # Ícone, ícone adaptativo e splash
├── public/             # Arquivos estáticos da versão web (não afetam o APK)
├── vercel.json         # Deploy web opcional
└── README.md           # Este guia
```

> `dist/`, `.expo/` e `node_modules/` são pastas geradas automaticamente e estão
> no `.gitignore`.

---

## 2. O que estava errado e foi corrigido

1. **`app.json` inválido**: o arquivo tinha **dois objetos JSON colados**
   (`{ ... } { ... }`), então o Expo não conseguia nem iniciar. Agora ele contém
   um único JSON válido, mantendo nome, slug, ícones, splash, Android e iOS.
2. **Splash screen**: adicionado `expo-splash-screen` e o plugin configurado
   com o mesmo fundo escuro (`#0A0A0F`) e o mesmo ícone de antes.
3. **`eas.json`**: removido o perfil `development` que exigia `expo-dev-client`
   (não instalado) e mantido o perfil `preview` com `buildType: "apk"`.
4. **`package.json`**: adicionados scripts de APK e de inicialização com cache
   limpo/túnel.
5. **Dependências**: versões conferidas com o SDK 58 do Expo
   (`expo install --check` → "Dependencies are up to date").
6. **Versão web**: adicionadas `react-dom`, `react-native-web` e
   `@expo/metro-runtime` para o script `npm run web` e o `vercel.json`
   continuarem funcionando (opcional, não é necessário para o celular).
7. **Validação**: o `App.tsx` passou no `tsc --noEmit` e o bundle foi gerado
   com sucesso para **Android** e **iOS**.

---

## 3. Pré-requisitos

- **Node.js 20 ou superior** (recomendado LTS): <https://nodejs.org>
- **npm** (vem com o Node)
- Celular Android ou iPhone com internet
- Aplicativo **Expo Go** instalado no celular:
  - Android: Play Store → "Expo Go"
  - iPhone: App Store → "Expo Go"
- Para gerar o APK: conta gratuita em <https://expo.dev/signup>
- Para gerar o APK: **Git** instalado (o EAS usa Git para montar o pacote):
  <https://git-scm.com/download/win>
- (Opcional) Android Studio se você quiser emulador ou build local.

### Se o PowerShell bloquear `npm`/`npx`

Neste computador os scripts `.ps1` estão bloqueados. Abra o PowerShell como
usuário normal e rode **uma vez**:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Depois feche e abra o PowerShell novamente. Alternativa imediata: use
`npm.cmd` e `npx.cmd` em vez de `npm` e `npx`.

---

## 4. Rodar no Expo Go (passo a passo)

### 4.1 Instalar as dependências

Abra o terminal na pasta do projeto:

```powershell
cd D:\BOSS_DO_IDEP\VS_CODE\Mobile-I-Final
npm install
```

> Se `npm` for bloqueado, use: `npm.cmd install`.

### 4.2 Iniciar o servidor do Expo

```powershell
npm start
```

ou, se `npm` estiver bloqueado:

```powershell
npx.cmd expo start
```

Vai aparecer no terminal um **QR Code** e um endereço tipo
`exp://192.168.x.x:8081`.

### 4.3 Abrir no celular

- **Android**: abra o **Expo Go** → "Scan QR code" → aponte para o QR Code.
- **iPhone**: abra a **Câmera** do iOS → aponte para o QR Code → toque em
  "Abrir no Expo Go".

O celular e o computador precisam estar **na mesma rede Wi-Fi**.

### 4.4 Se o QR Code não conectar

1. Verifique se o celular e o PC estão no mesmo Wi-Fi.
2. Libere o **Node.js** no Firewall do Windows para redes privadas.
3. Use o modo túnel:

   ```powershell
   npm run start:tunnel
   ```

   (na primeira vez o Expo pode pedir para instalar o `@expo/ngrok`; aceite)

4. Se ainda assim falhar, rode com cache limpo:

   ```powershell
   npm run start:clear
   ```

### 4.5 Atalhos úteis no terminal do Expo

| Tecla | Ação |
|-------|------|
| `r` | Recarregar o app |
| `a` | Abrir no emulador Android (se instalado) |
| `i` | Abrir no simulador iOS (somente macOS) |
| `w` | Abrir a versão web no navegador |
| `m` | Abrir o menu de desenvolvimento |
| `Ctrl + C` | Encerrar o servidor |

> O splash personalizado **não** aparece dentro do Expo Go (o Expo Go mostra o
> splash dele). Ele aparece normalmente no APK.

---

## 5. Gerar o APK instalável (EAS Build — recomendado)

O APK é gerado na nuvem do Expo, sem precisar instalar Android Studio.

### 5.1 Instalar o EAS CLI

```powershell
npm install -g eas-cli
```

Verifique:

```powershell
eas --version
```

> Se `npm`/`eas` forem bloqueados pelo PowerShell, aplique o ajuste da seção 3
> ou use `npm.cmd install -g eas-cli`.

### 5.2 Criar conta e fazer login

Crie a conta em <https://expo.dev/signup> e depois:

```powershell
eas login
```

Confirme com:

```powershell
eas whoami
```

### 5.3 Configurar o projeto (primeira vez)

```powershell
cd D:\BOSS_DO_IDEP\VS_CODE\Mobile-I-Final
eas build:configure
```

- Escolha **Android**.
- O EAS adiciona o `projectId` em `app.json` (isso é normal).
- Se aparecer a mensagem de que o projeto não é um repositório Git, instale o
  Git for Windows e rode `git init` + `git add .` + `git commit -m "init"`.
  Alternativa sem Git: defina `EAS_NO_VCS=1` antes do build:
  `$env:EAS_NO_VCS="1"` (não recomendado).

### 5.4 Gerar o APK

```powershell
npm run build:apk
```

Esse script executa:

```powershell
eas build --platform android --profile preview
```

- Na primeira vez o EAS pergunta se pode **gerar uma keystore** → responda
  **Yes** (ela fica salva na sua conta Expo; guarde o acesso à conta).
- O perfil `preview` está configurado com `"buildType": "apk"` e
  `"distribution": "internal"`.
- O build leva alguns minutos. O terminal mostra o link da página do build.

### 5.5 Baixar o APK

Quando o build terminar:

- O terminal mostra um link **"Open build details"**;
- Ou acesse <https://expo.dev/builds> → selecione o projeto → **Builds**;
- Na página do build, clique em **Download** (ou **Install**).

O arquivo baixado tem extensão **`.apk`** (ex.: `nt-oliveira-cotacoes.apk`).

### 5.6 Instalar no Android

1. Envie o `.apk` para o celular (cabo USB, Google Drive, WhatsApp, etc.).
2. Abra o arquivo no celular.
3. O Android vai pedir para permitir "instalar apps desconhecidos" para o app
   usado (Arquivos/Chrome). Ative a permissão e continue.
4. Se o Play Protect avisar, toque em **"Instalar mesmo assim"**.
5. Abra o app **NT Oliveira**.

> O APK é assinado pela keystore gerada pelo EAS. Para atualizar o app depois,
> gere um novo APK com a mesma conta/keystore e aumente a versão.
> Com `"appVersionSource": "remote"`, o EAS cuida do `versionCode` sozinho.
> Para mudar a versão exibida, edite `"version"` em `app.json`.

---

## 6. Gerar APK localmente (opcional, sem nuvem)

Só faça isso se tiver **Android Studio + JDK 17** configurados.

```powershell
cd D:\BOSS_DO_IDEP\VS_CODE\Mobile-I-Final
npx expo prebuild --platform android --clean
cd android
.\gradlew.bat assembleRelease
```

O APK de release fica em:

```
android\app\build\outputs\apk\release\app-release.apk
```

Se precisar de um APK de teste rapidamente (sem configurar keystore):

```powershell
.\gradlew.bat assembleDebug
```

e instale `android\app\build\outputs\apk\debug\app-debug.apk`.

> O build local cria a pasta `android/`. Se quiser voltar ao fluxo gerenciado,
> apague essa pasta antes de usar o EAS novamente.

---

## 7. Problemas comuns

| Problema | Solução |
|----------|---------|
| `npx.ps1 não pode ser carregado` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (seção 3) ou use `npx.cmd` |
| QR Code não conecta | Mesmo Wi-Fi, liberar Node no firewall, usar `npm run start:tunnel` |
| App não atualiza | `npm run start:clear` e recarregue com `r` |
| `Project is incompatible with this version of Expo Go` | Atualize o Expo Go na loja; o projeto usa SDK 58 |
| `eas: command not found` | `npm install -g eas-cli` e reabra o terminal |
| `eas build` pede Git | Instale o Git for Windows ou use `EAS_NO_VCS=1` |
| Build falha por dependências | `npm install` e depois `npx expo-doctor` |
| `expo-doctor` avisa que `.expo` não está no Git | O `.gitignore` já contém `.expo/`; o aviso aparece quando o Git não está instalado |
| APK não instala | Permita "instalar apps desconhecidos" e aceite o Play Protect |
| Quero mudar nome/ícone | `name`, `icon`, `android.adaptiveIcon` e `splash` em `app.json` |
| Quero mudar o pacote Android | `android.package` em `app.json` (ex.: `com.seunome.app`) |

---

## 8. Observações

- As cotações são **ilustrativas/demonstrativas**; o app não consulta APIs em
  tempo real.
- O identificador Android atual é `com.ntoliveira.cotacoes`. Se for publicar na
  Play Store, use um identificador único e mantenha-o para sempre.
- Comandos úteis:

```powershell
npm run typecheck   # valida o TypeScript
npm run web         # versão web (opcional)
npm run start       # Expo Go
npm run build:apk   # APK via EAS
```
