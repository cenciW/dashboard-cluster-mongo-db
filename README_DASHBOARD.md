# Dashboard Cluster MongoDB

Dashboard web para monitoramento e gerenciamento de logs do cluster MongoDB.

## Funcionalidades

### 🌐 Status do Cluster em Tempo Real

- Visualização do status de todos os nós (up/down)
- Identificação do nó primário e secundários
- Métricas de saúde e uptime
- Atualização automática a cada 5 segundos

### 📝 CRUD Completo de Logs

- Criar novos logs
- Editar logs existentes
- Excluir logs
- Filtros por nível, origem e busca de texto
- Paginação e ordenação

### 📊 Dashboard Completo

- Visão geral com métricas principais
- Abas organizadas para cluster e logs
- Interface responsiva
- Design moderno com ShadCN UI

## Tecnologias Utilizadas

- **Next.js 15** - Framework React
- **TypeScript** - Tipagem estática
- **TailwindCSS** - Estilização
- **ShadCN UI** - Componentes de interface
- **Lucide React** - Ícones
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de dados
- **Axios** - Cliente HTTP
- **Date-fns** - Manipulação de datas

## Como Executar

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 3. Executar o Projeto

```bash
npm run dev
```

O dashboard estará disponível em: http://localhost:3000

## Estrutura do Projeto

```
src/
├── app/
│   └── page.tsx              # Página principal do dashboard
├── components/
│   ├── ui/                   # Componentes ShadCN UI
│   ├── cluster-status.tsx    # Componente de status do cluster
│   ├── log-form.tsx         # Formulário de logs
│   └── logs-management.tsx  # Gerenciamento de logs
├── hooks/
│   └── use-real-time-cluster.ts  # Hook para tempo real
├── services/
│   └── api.ts               # Serviços de API
└── types/
    └── index.ts             # Tipos TypeScript
```

## Componentes Principais

### ClusterStatusComponent

- Mostra status em tempo real dos nós do cluster
- Identifica nós primários e secundários
- Exibe métricas de saúde e uptime
- Atualização automática configurável

### LogsManagement

- CRUD completo de logs
- Filtros avançados
- Tabela responsiva
- Confirmações de ações

### Dashboard

- Integra todos os componentes
- Três abas principais: Visão Geral, Cluster, Logs
- Métricas rápidas
- Interface intuitiva

## API Endpoints Esperados

### Cluster

```
GET /api/cluster/status
```

### Logs

```
GET /api/logs?level=&search=&source=
POST /api/logs
PUT /api/logs/:id
DELETE /api/logs/:id
GET /api/logs/:id
```

## Funcionalidades de Tempo Real

- **Polling automático** do status do cluster
- **Atualizações visuais** imediatas
- **Indicadores de conectividade**
- **Controle manual** de atualização

## Personalização

### Intervalos de Atualização

```typescript
<ClusterStatusComponent refreshInterval={3000} />
```

### Configuração da API

```typescript
// src/services/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
```

## Scripts Disponíveis

- `npm run dev` - Executar em desenvolvimento
- `npm run build` - Build para produção
- `npm run start` - Executar build de produção
- `npm run lint` - Verificar código

## Observações

1. **Certificar-se** de que o backend está rodando na porta configurada
2. **Configurar CORS** no backend para aceitar requisições do frontend
3. **Implementar autenticação** se necessário para ambiente de produção
4. **Configurar variáveis** de ambiente adequadamente

## Próximos Passos Possíveis

- Implementar WebSockets para tempo real mais eficiente
- Adicionar gráficos de métricas históricas
- Implementar sistema de alertas
- Adicionar autenticação e autorização
- Criar temas dark/light
- Implementar export de logs
