-- Leitura pública dos dados brutos de atividade legislativa.
-- Aplicar depois de 20251005000100_create_legislativo.sql.
-- Somente SELECT para anon/authenticated; escrita permanece com service_role.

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
  end loop;
end $$;
