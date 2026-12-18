-- Leitura e escrita dos dados brutos de atividade legislativa via anon.
-- Aplicar depois de 20251005000100_create_legislativo.sql.
-- O projeto não possui secret SUPABASE_SERVICE_ROLE_KEY no GitHub Actions;
-- a ingestão roda com a chave anon pelo mesmo padrão das RPCs do podcast.
-- Delete permanece sem policy (negado).

do $$
declare
  tabela text;
begin
  foreach tabela in array array[
    'partidos',
    'ufs',
    'agentes_politicos',
    'proposicoes',
    'proposicao_autores',
    'votacoes',
    'votos_parlamentares',
    'temas',
    'proposicao_temas',
    'votacao_temas'
  ]
  loop
    execute format('alter table %I enable row level security', tabela);
    execute format(
      'drop policy if exists %I on %I',
      'leitura publica ' || tabela,
      tabela
    );
    execute format(
      'create policy %I on %I for select to anon, authenticated using (true)',
      'leitura publica ' || tabela,
      tabela
    );
    execute format(
      'drop policy if exists %I on %I',
      'insercao publica ' || tabela,
      tabela
    );
    execute format(
      'create policy %I on %I for insert to anon, authenticated with check (true)',
      'insercao publica ' || tabela,
      tabela
    );
    execute format(
      'drop policy if exists %I on %I',
      'atualizacao publica ' || tabela,
      tabela
    );
    execute format(
      'create policy %I on %I for update to anon, authenticated using (true) with check (true)',
      'atualizacao publica ' || tabela,
      tabela
    );
  end loop;
end $$;
