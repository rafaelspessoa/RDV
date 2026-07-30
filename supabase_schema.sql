-- ============================================================
-- SCRIPT DE CRIAÇÃO DO BANCO DE DADOS SUPABASE (RDV - MTF)
-- Copie e cole este código no SQL Editor do seu projeto Supabase
-- (https://app.supabase.com/project/_/sql)
-- ============================================================

-- 1. Criar Tabela de Despesas
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_email TEXT NOT NULL,
    user_name TEXT NOT NULL,
    cidade TEXT NOT NULL,
    estabelecimento TEXT,
    valor NUMERIC(10, 2) NOT NULL,
    date DATE NOT NULL,
    categoria TEXT NOT NULL,
    descricao TEXT,
    comprovante_url TEXT,
    status TEXT DEFAULT 'Aprovado',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Criar Tabela de Usuários / Colaboradores
CREATE TABLE IF NOT EXISTS public.users_profile (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    department TEXT DEFAULT 'Comercial',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Inserir Usuários Iniciais
INSERT INTO public.users_profile (name, email, department)
VALUES 
  ('Rafael Pessoa', 'rafaelspessoa@gmail.com', 'Diretoria'),
  ('Maria Silva', 'maria.silva@mtf.com.br', 'Comercial'),
  ('Carlos Oliveira', 'carlos.oliveira@mtf.com.br', 'Operações')
ON CONFLICT (email) DO NOTHING;

-- 3. Habilitar RLS (Row Level Security) com Acesso Livre para Leitura/Escrita
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users_profile ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir leitura total em expenses" ON public.expenses FOR SELECT USING (true);
CREATE POLICY "Permitir insercao total em expenses" ON public.expenses FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir edicao total em expenses" ON public.expenses FOR UPDATE USING (true);
CREATE POLICY "Permitir exclusao total em expenses" ON public.expenses FOR DELETE USING (true);

CREATE POLICY "Permitir leitura total em users_profile" ON public.users_profile FOR SELECT USING (true);
CREATE POLICY "Permitir insercao em users_profile" ON public.users_profile FOR INSERT WITH CHECK (true);

-- 4. Criar Bucket no Storage para Fotos de Comprovantes
INSERT INTO storage.buckets (id, name, public) 
VALUES ('comprovantes', 'comprovantes', true)
ON CONFLICT (id) DO NOTHING;

-- Política de Acesso Público ao Storage de Comprovantes
CREATE POLICY "Acesso público ao bucket comprovantes" ON storage.objects 
FOR ALL USING (bucket_id = 'comprovantes') WITH CHECK (bucket_id = 'comprovantes');
