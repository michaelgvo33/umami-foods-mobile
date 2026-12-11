import { useCallback, useRef } from "react";
import { View } from "react-native";

import { useBuscaCep } from "../../hooks/useBuscaCep";
import { onlyDigits } from "../../utils/masks";
import LabeledInput from "../ui/LabeledInput";
import { criarEstilos } from "../../theme/estilos";

export default function FormEndereco({ valor, onChange, desabilitado = false }) {
  const numeroRef = useRef(null);

  const preencher = useCallback(
    (endereco) => {
      ["logradouro", "bairro", "cidade", "estado"].forEach((campo) => {
        if (endereco[campo]) onChange(campo, endereco[campo]);
      });
      setTimeout(() => numeroRef.current?.focus(), 50);
    },
    [onChange],
  );

  const cep = useBuscaCep(preencher);

  const aoDigitarCep = (texto) => {
    const digitos = onlyDigits(texto).slice(0, 8);
    onChange("cep", digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos);
    cep.aoDigitarCep(digitos);
  };

  return (
    <View>
      <LabeledInput
        label="CEP *"
        placeholder="00000-000"
        value={valor.cep}
        onChangeText={aoDigitarCep}
        keyboardType="number-pad"
        maxLength={9}
        editable={!desabilitado}
        carregando={cep.buscando}
        error={cep.erro}
        ajuda={cep.buscando ? "Buscando endereço..." : "Digite o CEP para preencher o endereço automaticamente."}
      />
      <LabeledInput
        label="Logradouro *"
        placeholder="Rua, avenida, travessa..."
        value={valor.logradouro}
        onChangeText={(t) => onChange("logradouro", t)}
        autoCapitalize="words"
        editable={!desabilitado}
      />

      <View style={styles.linha}>
        <LabeledInput
          inputRef={numeroRef}
          label="Número *"
          placeholder="Nº"
          value={valor.numero}
          onChangeText={(t) => onChange("numero", t.replace(/[^0-9a-zA-Z/-]/g, ""))}
          maxLength={10}
          editable={!desabilitado}
          containerStyle={styles.estreito}
        />
        <LabeledInput
          label="Complemento"
          placeholder="Apto, bloco..."
          value={valor.complemento}
          onChangeText={(t) => onChange("complemento", t)}
          editable={!desabilitado}
          containerStyle={styles.largo}
        />
      </View>

      <LabeledInput
        label="Bairro *"
        placeholder="Bairro"
        value={valor.bairro}
        onChangeText={(t) => onChange("bairro", t)}
        autoCapitalize="words"
        editable={!desabilitado}
      />

      <View style={styles.linha}>
        <LabeledInput
          label="Cidade *"
          placeholder="Cidade"
          value={valor.cidade}
          onChangeText={(t) => onChange("cidade", t.replace(/[^\p{L}\p{M} '’-]/gu, ""))}
          autoCapitalize="words"
          editable={!desabilitado}
          containerStyle={styles.largo}
        />
        <LabeledInput
          label="UF *"
          placeholder="RJ"
          value={valor.estado}
          onChangeText={(t) =>
            onChange(
              "estado",
              t
                .replace(/[^a-zA-Z]/g, "")
                .toUpperCase()
                .slice(0, 2),
            )
          }
          autoCapitalize="characters"
          maxLength={2}
          editable={!desabilitado}
          containerStyle={styles.estreito}
        />
      </View>
    </View>
  );
}

const styles = criarEstilos(() => ({
  linha: { flexDirection: "row", gap: 12 },
  estreito: { flex: 1, width: undefined, minWidth: 80 },
  largo: { flex: 2.2, width: undefined },
}));
