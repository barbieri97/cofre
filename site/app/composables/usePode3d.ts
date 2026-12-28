function temWebgl(): boolean {
  try {
    const contexto = document.createElement('canvas').getContext('webgl2')
    contexto?.getExtension('WEBGL_lose_context')?.loseContext()
    return contexto !== null
  }
  catch {
    return false
  }
}

/** Falso no servidor, sem WebGL 2, com movimento reduzido ou com economia de dados. */
export function usePode3d() {
  const pode = ref(false)
  let consulta: MediaQueryList | undefined
  let suporta = false
  const atualizar = () => {
    pode.value = suporta && !consulta?.matches
  }

  onMounted(() => {
    const conexao = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    consulta = window.matchMedia('(prefers-reduced-motion: reduce)')
    consulta.addEventListener('change', atualizar)
    if (consulta.matches || conexao?.saveData) return
    suporta = temWebgl()
    atualizar()
  })
  onBeforeUnmount(() => consulta?.removeEventListener('change', atualizar))

  return pode
}
