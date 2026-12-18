-- Adicionar coluna senha na tabela cadastros
-- Execute este SQL no painel do Supabase (SQL Editor)

ALTER TABLE cadastros ADD COLUMN IF NOT EXISTS senha TEXT;

-- Índice para busca rápida por nome_completo (usado no login)
CREATE INDEX IF NOT EXISTS idx_cadastros_nome_completo ON cadastros(nome_completo);

-- Índice para busca por CPF (usado na recuperação de senha)
CREATE INDEX IF NOT EXISTS idx_cadastros_cpf ON cadastros(cpf);
