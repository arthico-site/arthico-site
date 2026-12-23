// Seminovos que o dono confirmou, em 23/12/2026, terem sido todos testados, ligados e estarem funcionando.
// No painel eles ainda estão como "não testado" (padrão do cadastro); aqui o site mostra o estado confirmado.
// Só troca o "nao_testado": se no painel o item for marcado como defeito, peças ou revisado, vale o painel.
// Aparelho novo no estoque não entra nesta lista: marque o Estado dele no painel (Estoque → aparelho → Estado).
const TESTADOS = new Set(Array.from({ length: 20 }, (_, i) => `EQ-${String(i + 1).padStart(4, '0')}`))
export const comTeste = (e) => (e.estado === 'nao_testado' && TESTADOS.has(e.codigo) ? { ...e, estado: 'funcionando' } : e)
