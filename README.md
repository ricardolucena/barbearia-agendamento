# Barbearia — App de Agendamento (MVP leve)

Aplicativo web direto ao ponto:
- Cadastro de serviços (nome, preço, duração)
- Agenda semanal (aberto/fechado + horário início/fim + slot em minutos)
- Cliente vê apenas horários disponíveis e agenda
- Painel admin para ver agendamentos, cancelar e exportar CSV

## Limitação do MVP
Os dados ficam no **localStorage do navegador** (ótimo para demo e uso em 1 dispositivo).
Para multi-dispositivo (cliente agenda no celular e barbeiro vê no dele), basta plugar backend simples.

## Rodar local
```bash
npm install
cp .env.example .env
npm run dev
```

## Deploy (Netlify)
Build: `npm run build`  
Publish dir: `dist`  
Env vars: veja `.env.example`

## Rotas
- Cliente: `/`
- Admin: `/admin` (PIN)
- Painel: `/admin/painel`
