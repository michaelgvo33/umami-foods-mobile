import { useNavigation } from "@react-navigation/native";
import { useState } from "react";

import { Button, Cabecalho, Cartao, FormMessage, LabeledInput, Tela, Texto } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { enviarContato } from "../../services/contatoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { isValidEmail } from "../../utils/masks";

export default function ContatoScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();

  const [form, setForm] = useState({ nome: user?.nome ?? "", email: user?.email ?? "", assunto: "", mensagem: "" });
  const [enviando, setEnviando] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const alterar = (campo) => (texto) => setForm((atual) => ({ ...atual, [campo]: texto }));

  async function enviar() {
    if (enviando) return;
    if (Object.values(form).some((valor) => !valor.trim()))
      return setFeedback({ type: "erro", message: "Preencha nome, e-mail, assunto e mensagem." });
    if (!isValidEmail(form.email))
      return setFeedback({ type: "erro", message: "Digite um e-mail válido. Exemplo: nome@email.com." });

    try {
      setEnviando(true);
      setFeedback(null);
      await enviarContato({
        nome: form.nome.trim(),
        email: form.email.trim().toLowerCase(),
        assunto: form.assunto.trim(),
        mensagem: form.mensagem.trim(),
      });
      setForm((atual) => ({ ...atual, assunto: "", mensagem: "" }));
      setFeedback({ type: "sucesso", message: "Mensagem enviada! Responderemos em breve por e-mail." });
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível enviar a mensagem." });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela
      cabecalho={<Cabecalho titulo="Fale conosco" onVoltar={() => navigation.goBack()} />}
      rodape={
        <>
          <FormMessage type={feedback?.type} message={feedback?.message} style={styles.mensagemRetorno} />
          <Button textButton="Enviar mensagem" onPress={enviar} loading={enviando} />
        </>
      }
    >
      <Texto variante="corpo" cor={colors.textSecondary} style={styles.intro}>
        Dúvidas, sugestões ou algum problema com um pedido? Escreva para a equipe da Umami Foods.
      </Texto>
      <Cartao>
        <LabeledInput label="Nome" value={form.nome} onChangeText={alterar("nome")} autoCapitalize="words" />
        <LabeledInput
          label="E-mail"
          value={form.email}
          onChangeText={alterar("email")}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <LabeledInput
          label="Assunto"
          placeholder="Ex.: Dúvida sobre entrega"
          value={form.assunto}
          onChangeText={alterar("assunto")}
          maxLength={120}
        />
        <LabeledInput
          label="Mensagem"
          placeholder="Escreva aqui"
          value={form.mensagem}
          onChangeText={alterar("mensagem")}
          multiline
          maxLength={1000}
          containerStyle={styles.ultimo}
        />
      </Cartao>
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  intro: { marginBottom: 16 },
  ultimo: { marginBottom: 0 },
  mensagemRetorno: { marginBottom: 10 },
}));
