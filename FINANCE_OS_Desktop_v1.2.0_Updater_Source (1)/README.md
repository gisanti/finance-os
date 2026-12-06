# FINANCE OS Desktop

Aplicativo financeiro local para Windows 11.

## Desenvolvimento
- Node.js 22
- `cd finance-os-desktop`
- `npm install`
- `npm start`

## Build e publicação
A publicação é feita por GitHub Actions ao enviar uma tag `v*`.
O workflow compila o instalador NSIS para Windows e publica os artefatos no GitHub Releases.
O aplicativo usa `electron-updater` e consulta as releases deste repositório.

## Dados e privacidade
Os dados financeiros permanecem no perfil local do Windows (`app.getPath('userData')`).
Não envie arquivos de dados, backups ou informações pessoais ao repositório.
O atualizador cria um backup automático antes de instalar uma atualização.

## Primeira instalação com atualizador
A versão 1.2.0 é a primeira versão preparada para atualização integrada. Instalações anteriores precisam receber esta versão por instalador uma única vez. Depois disso, as atualizações compatíveis poderão ser feitas dentro do aplicativo.
