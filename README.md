# 📝 TaskManager Pro

Sistema de gestão de tarefas com autenticação JWT e controlo de acessos (RBAC).

## 🚀 Funcionalidades
* **Autenticação**: Login seguro com JWT.
* **Gestão de Tarefas**: CRUD completo (Criar, Listar, Editar e Apagar).
* **Painel de Administração**: Gestão de utilizadores e alteração de privilégios (Member/Manager), funcionalidade exclusiva do Admin.
* **Filtros**: Visualização de tarefas pendentes e concluídas.

## 🛠️ Tecnologias Utilizadas
* **Backend**: .NET 8 Web API, Entity Framework Core, PostgreSQL.
* **Frontend**: Angular 17+, TypeScript, SCSS, FontAwesome.
* **Segurança**: JWT (JSON Web Tokens), CORS Policy.

## ⚙️ Como Executar

### Backend
1. Navega para a pasta `Backend`.
2. Configura a tua string de ligação no `appsettings.json`.
3. Executa as migrações: `dotnet ef database update`.
4. Corre a API: `dotnet run`.

### Frontend
1. Navega para a pasta `Frontend/TaskManagerUI`.
2. Instala as dependências: `npm install`.
3. Inicia o projeto: `ng serve`.
4. Abre o browser em `http://localhost:4200`.

## 👥 Utilizadores Predefinidos
* **Admin**: admin@teste.com / 123
* **Manager**: manager@teste.com / 123
* **Member**: member@teste.com / 123
