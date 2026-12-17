"""Testes do gerador de podcast (mocked, sem rede).

Cobre o empacotamento das notícias no prompt, a geração do roteiro com o modelo
dedicado (PODCAST_LLM_MODEL — independente do modelo da síntese), a conversão
em áudio via edge-tts e o registro na tabela podcast_episodios.
"""

import json

import pytest

import podcast
from podcast import (
    _gerar_roteiro,
    _tts_em_mp3,
    _duracao_aprox,
    _titulo_da_semana,
    _episodio_da_semana_ja_existe,
    _registrar_episodio,
)


def _noticias_fake():
    return [
        {"titulo": "Governo anuncia pacote econômico e mercado reage",
         "publicado_em": "2026-09-04T10:00:00Z",
         "resumo": "O governo anunciou medidas fiscais. Analistas avaliaram impactos.",
         "categoria": "Economia", "tipo_fonte": "imprensa",
         "politico": {"nome": "João Exemplo"}},
        {"titulo": "Deputado propõe projeto sobre transparência",
         "publicado_em": "2026-09-03T10:00:00Z",
         "resumo": "Tramita projeto que amplia regras de transparência em contratos públicos.",
         "categoria": "Legislação", "tipo_fonte": "oficial",
         "politico": {"nome": "Maria Exemplo"}},
    ]


class FakePost:
    class Resp:
        def __init__(self, data, status=200):
            self._data = data
            self.ok = status == 200
            self.status_code = status
            self.headers = {}

        def json(self):
            return self._data

    def __init__(self, response):
        self._response = response
        self.calls = []

    def __call__(self, *args, **kwargs):
        self.calls.append((args, kwargs))
        return self._response


def test_modelo_padrao_e_dedicado():
    assert podcast.LLM_MODEL_PADRAO == "openai/gpt-oss-120b"
    assert podcast.LLM_MODEL_PADRAO not in ("openai/gpt-oss-20b",)


def test_gerar_roteiro_sem_chave_nao_tenta_llm(monkeypatch):
    monkeypatch.delenv("LLM_API_KEY", raising=False)
    assert _gerar_roteiro(_noticias_fake()) is None


def test_gerar_roteiro_usa_modelo_dedicado(monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "chave-teste")
    monkeypatch.setenv("PODCAST_LLM_MODEL", "openai/gpt-oss-120b")
    fake = FakePost(FakePost.Resp({
        "choices": [{"message": {"content": "Roteiro de teste."}}]
    }))
    monkeypatch.setattr(podcast.requests, "post", fake)

    roteiro = _gerar_roteiro(_noticias_fake())
    assert roteiro == "Roteiro de teste."

    assert len(fake.calls) == 1
    _url, payload = fake.calls[0][0], fake.calls[0][1]["json"]
    assert payload["model"] == "openai/gpt-oss-120b"
    assert payload["max_tokens"] == 7000
    assert payload["messages"][0]["role"] == "system"
    assert "Brasil Transparente" in payload["messages"][0]["content"]
    corpo = json.loads(payload["messages"][1]["content"].split("\n\n", 1)[1])
    assert corpo[0]["titulo"] == "Governo anuncia pacote econômico e mercado reage"


def test_tts_em_mp3_generico(monkeypatch):
    import sys
    import types

    class FakeCommunicate:
        def __init__(self, texto, voice=None, max_retries=2, retry_delay=1.0):
            self.texto = texto
            self.voice = voice
            self.max_retries = max_retries
            self.retry_delay = retry_delay

        async def save(self, path):
            with open(path, "wb") as fp:
                fp.write(b"AUDIO-MP3-BYTES-TESTE")

    fake_mod = types.ModuleType("edge_tts")
    fake_mod.Communicate = FakeCommunicate
    monkeypatch.setitem(sys.modules, "edge_tts", fake_mod)

    dados = _tts_em_mp3("Roteiro de áudio para teste.", voz="pt-BR-FranciscaNeural")
    assert dados == b"AUDIO-MP3-BYTES-TESTE"


def test_tts_em_mp3_rejeita_audio_vazio(monkeypatch):
    import sys
    import types

    class FakeCommunicate:
        def __init__(self, texto, voice=None, max_retries=2, retry_delay=1.0):
            pass

        async def save(self, path):
            open(path, "wb").close()

    fake_mod = types.ModuleType("edge_tts")
    fake_mod.Communicate = FakeCommunicate
    monkeypatch.setitem(sys.modules, "edge_tts", fake_mod)

    with pytest.raises(RuntimeError, match="vazio"):
        _tts_em_mp3("texto", voz="pt-BR-FranciscaNeural")


def test_executar_com_retry_recupera_526(monkeypatch):
    import podcast as p

    class Erro526(Exception):
        code = "526"

    class Query:
        def __init__(self):
            self.chamadas = 0

        def execute(self):
            self.chamadas += 1
            if self.chamadas < 3:
                raise Erro526("Invalid SSL certificate")
            return "ok"

    esperas = []
    monkeypatch.setattr(p.time, "sleep", esperas.append)
    query = Query()

    assert p._executar_com_retry(query) == "ok"
    assert query.chamadas == 3
    assert esperas == [5, 10]


def test_executar_com_retry_nao_repete_erro_4xx(monkeypatch):
    import podcast as p

    class Erro404(Exception):
        code = "404"

    class Query:
        def __init__(self):
            self.chamadas = 0

        def execute(self):
            self.chamadas += 1
            raise Erro404("not found")

    monkeypatch.setattr(p.time, "sleep", lambda _s: pytest.fail("não deveria dormir"))
    query = Query()

    with pytest.raises(Erro404):
        p._executar_com_retry(query)
    assert query.chamadas == 1


def test_duracao_aprox_proporcional():
    curto = _duracao_aprox("apenas duas palavras sim")
    longo = _duracao_aprox(" ".join(["palavra"] * 300))
    assert curto >= 30
    assert longo > curto


def test_titulo_da_semana_e_da_segunda():
    titulo = _titulo_da_semana()
    assert titulo.startswith("Resumo da semana de ")


def test_episodio_da_semana_ja_existe():
    class RespExiste:
        data = [{"id": 1}]
        error = None

    class RespVazio:
        data = []
        error = None

    class Client:
        def __init__(self, resp):
            self._resp = resp
            self._params = []

        def table(self, name):
            self._name = name
            return self

        def select(self, *a, **k):
            return self

        def eq(self, campo, valor):
            self._params.append((campo, valor))
            return self

        def limit(self, *a, **k):
            return self

        def execute(self):
            return self._resp

    existe = Client(RespExiste())
    assert _episodio_da_semana_ja_existe(existe, "Resumo da semana de 31/08") is True
    assert existe._params == [("titulo", "Resumo da semana de 31/08")]

    vazio = Client(RespVazio())
    assert _episodio_da_semana_ja_existe(vazio, "Outro título") is False


def test_carregar_noticias_passa_filtros(monkeypatch):
    import podcast as p

    class Seq:
        def __init__(self, rows):
            self.rows = rows
            self.steps = []

        def select(self, *a, **k):
            self.steps.append(("select", a, k))
            return self

        def eq(self, *a, **k):
            self.steps.append(("eq", a, k))
            return self

        def neq(self, *a, **k):
            self.steps.append(("neq", a, k))
            return self

        def gte(self, *a, **k):
            self.steps.append(("gte", a, k))
            return self

        def order(self, *a, **k):
            self.steps.append(("order", a, k))
            return self

        def limit(self, *a, **k):
            self.steps.append(("limit", a, k))
            return self

        def execute(self):
            return type("Resp", (), {"data": self.rows, "error": None})()

    seq = Seq([
        {"id": 1, "titulo": "N", "resumo": "ok"},
        {"id": 2, "titulo": "N2", "resumo": ""},
        {"id": 3, "titulo": "N3", "resumo": "   "},
    ])
    client = type("Client", (), {"table": lambda self, name: seq})()

    out = p._carregar_noticias(client, 7)
    assert [n["id"] for n in out] == [1]
    assert "politico:politicos(nome)" in seq.steps[0][1][0]
    filtros = {
        s[1][0]: s[1][1]
        for s in seq.steps if s[0] in ("eq", "gte", "neq")
    }
    assert filtros["status"] == "publicado"
    assert "gte" in [s[0] for s in seq.steps]

    # O filtro de resumo precisa vir ANTES do limit, senão as 40 notícias
    # mais recentes sem síntese esgotam o limite e o podcast não encontra nada.
    nomes = [s[0] for s in seq.steps]
    assert "neq" in nomes
    assert nomes.index("neq") < nomes.index("limit")
    assert filtros["resumo"] == ""


def test_registrar_episodio_usa_rpc_anon():
    class Resp:
        data = [42]
        error = None

    class Client:
        def __init__(self):
            self.calls = []

        def rpc(self, nome, params=None):
            self.calls.append((nome, params))
            return self

        def execute(self):
            return Resp()

    client = Client()
    ok = _registrar_episodio(client, "Titulo", "Desc", "Roteiro", "https://url/audio.mp3",
                             thumb_url="https://url/thumb.jpg")
    assert ok is True
    nome, params = client.calls[0]
    assert nome == "registrar_episodio"
    assert params["dados"]["titulo"] == "Titulo"
    assert params["dados"]["thumb_url"] == "https://url/thumb.jpg"


def test_build_client_cai_para_anon_sem_service_role(monkeypatch):
    import podcast as p

    chamadas = []

    def fake_create_client(url, key):
        chamadas.append((url, key))
        return object()

    monkeypatch.setenv("NEXT_PUBLIC_SUPABASE_URL", "https://proj.supabase.co")
    monkeypatch.delenv("SUPABASE_SERVICE_ROLE_KEY", raising=False)
    monkeypatch.setenv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon_key")
    monkeypatch.setattr("supabase.create_client", fake_create_client)

    p._build_client()
    assert chamadas == [("https://proj.supabase.co", "anon_key")]