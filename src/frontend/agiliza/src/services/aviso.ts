import { toast } from 'sonner'

/** Avisos rápidos (toasts) que somem sozinhos. Use para confirmar ações; erros de formulário continuam inline. */
export const avisar = {
  sucesso: (mensagem: string, descricao?: string) => toast.success(mensagem, { description: descricao }),
  erro: (mensagem: string, descricao?: string) => toast.error(mensagem, { description: descricao }),
  info: (mensagem: string, descricao?: string) => toast(mensagem, { description: descricao }),
}
