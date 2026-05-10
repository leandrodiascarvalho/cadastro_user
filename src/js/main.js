document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formCadastro');
  const inputs = form.querySelectorAll('input');
  
  const cepInput = document.getElementById('cep');
  const enderecoInput = document.getElementById('endereco');
  const bairroInput = document.getElementById('bairro');
  const cidadeInput = document.getElementById('cidade');
  const estadoInput = document.getElementById('estado');

  // Restaura os dados do localStorage ao carregar a página
  inputs.forEach(input => {
    if (input.id) {
      const savedValue = localStorage.getItem(`cadastro_${input.id}`);
      if (savedValue) {
        input.value = savedValue;
      }
      
      // Salva os dados no localStorage sempre que o usuário digitar algo
      input.addEventListener('input', () => {
        localStorage.setItem(`cadastro_${input.id}`, input.value);
      });
    }
  });

  // Função para buscar o endereço automaticamente via CEP
  const fetchAddress = async (cep) => {
    try {
      // Feedback visual de carregamento
      enderecoInput.value = 'Buscando...';
      bairroInput.value = 'Buscando...';
      cidadeInput.value = 'Buscando...';
      estadoInput.value = '...';

      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();

      if (data.erro) {
        throw new Error('CEP não encontrado');
      }

      // Preenche os campos
      enderecoInput.value = data.logradouro || '';
      bairroInput.value = data.bairro || '';
      cidadeInput.value = data.localidade || '';
      estadoInput.value = data.uf || '';
      
      // Atualiza o localStorage com os campos preenchidos automaticamente
      localStorage.setItem('cadastro_endereco', enderecoInput.value);
      localStorage.setItem('cadastro_bairro', bairroInput.value);
      localStorage.setItem('cadastro_cidade', cidadeInput.value);
      localStorage.setItem('cadastro_estado', estadoInput.value);
      
      // Remove o bloqueio (readonly) se a API não trouxer a rua/bairro para o usuário poder preencher manualmente
      if (!data.logradouro) enderecoInput.removeAttribute('readonly');
      else enderecoInput.setAttribute('readonly', 'true');
      
      if (!data.bairro) bairroInput.removeAttribute('readonly');
      else bairroInput.setAttribute('readonly', 'true');

    } catch (error) {
      alert('Erro ao buscar o CEP. Por favor, verifique o número digitado.');
      clearAddressFields();
    }
  };

  // Máscara do CEP e gatilho de busca ao digitar
  cepInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    
    // Máscara 00000-000
    if (value.length > 5) {
      value = value.replace(/^(\d{5})(\d)/, '$1-$2');
    }
    e.target.value = value;
    
    // Dispara a busca automaticamente ao completar os 8 números do CEP
    const rawCep = value.replace(/\D/g, '');
    if (rawCep.length === 8) {
      fetchAddress(rawCep);
    }
  });

  // Validação extra caso o usuário saia do campo com CEP incompleto
  cepInput.addEventListener('blur', (e) => {
    const rawCep = e.target.value.replace(/\D/g, '');
    if (rawCep.length > 0 && rawCep.length !== 8) {
      alert('CEP inválido. Digite 8 números.');
      clearAddressFields();
    }
  });

  function clearAddressFields() {
    enderecoInput.value = '';
    bairroInput.value = '';
    cidadeInput.value = '';
    estadoInput.value = '';
    
    // Limpa do localStorage
    localStorage.removeItem('cadastro_endereco');
    localStorage.removeItem('cadastro_bairro');
    localStorage.removeItem('cadastro_cidade');
    localStorage.removeItem('cadastro_estado');
    
    // Devolve o atributo readonly
    enderecoInput.setAttribute('readonly', 'true');
    bairroInput.setAttribute('readonly', 'true');
  }

  // Exibir mensagem de sucesso e limpar o formulário
  form.addEventListener('submit', (e) => {
    e.preventDefault(); // Evita o recarregamento da página

    // Cria o elemento da mensagem (Toast)
    const toast = document.createElement('div');
    toast.className = 'success-toast';
    toast.innerHTML = '<strong>Sucesso!</strong> Cadastro com sucesso, aguarde logo enviaremos um email de confirmação.';
    
    document.body.appendChild(toast);

    // Remove a mensagem após 5 segundos
    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 500);
    }, 5000);

    // Limpa o localStorage e o formulário
    inputs.forEach(input => {
      if (input.id) {
        localStorage.removeItem(`cadastro_${input.id}`);
      }
    });
    form.reset();
    
    // Volta o readonly para os campos de endereço
    clearAddressFields();
  });
});
