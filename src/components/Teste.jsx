import React, { useState } from 'react';
import { Table, Button, Tag, message, Space } from 'antd';
import axios from 'axios';

const diasSemana = [
  'Dom','Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb',
  'Dom','Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb',
];

// Gera as chaves dos 14 dias: sem1_segunda, sem1_terca, ..., sem2_domingo
const gerarChavesDias = () => {
  const chaves = [];
//  for (let semana = 1; semana <= 2; semana++) {
    diasSemana.forEach((dia, index) => {
      chaves.push({
//        key: `sem${semana}_dia${index}`,
//        titulo: `${dia} (S${semana})`,
        key: `dia${index}`,
        titulo: `${dia}`,
      });
    });
//  }
  return chaves;
};

const listaDias = gerarChavesDias();

// Cria o estado inicial com todos os dias marcados como "TRABALHO"
const criarDadosIniciais = (funcionarios) => {
  return funcionarios.map((func) => {
    const registro = { key: func.id, id: func.id, nome: func.nome };
    listaDias.forEach((dia) => {
      registro[dia.key] = 'TRAB';
    });
    return registro;
  });
};

const Teste = () => {

  const [loading, setLoading] = useState(false);
  const [dados, setDados] = useState(() =>
    criarDadosIniciais([
      { id: 1, nome: 'Ana Silva' },
      { id: 2, nome: 'Carlos Souza' },
      { id: 3, nome: 'Mariana Costa' },
    ])
  );

  // Alterna o status entre TRABALHO e FOLGA ao clicar na célula
  const alternarSituacao = (idFuncionario, chaveDia) => {
    setDados((prevDados) =>
      prevDados.map((linha) => {
        if (linha.id === idFuncionario) {
          const novoStatus =
            linha[chaveDia] === 'TRAB' ? 'FOLGA' : 'TRAB';
          return { ...linha, [chaveDia]: novoStatus };
        }
        return linha;
      })
    );
  };

  // Monta as colunas da tabela (Nome + 14 dias)
  const colunas = [
    {
      title: 'Nome',
      dataIndex: 'nome',
      key: 'nome',
      fixed: 'left',
      width: '15%',
    },
    {
      title: '1a Semana',
      children: listaDias.slice(0, 7).map((dia) => ({
        title: dia.titulo,
        dataIndex: dia.key,
        key: dia.key,
        align: 'center',
//        width: 115,
        // Torna a célula inteira clicável
        onCell: (record) => ({
          onClick: () => alternarSituacao(record.id, dia.key),
          style: { cursor: 'pointer', userSelect: 'none' },
        }),
        render: (status) => (
          <Tag color={status === 'TRAB' ? 'blue' : 'volcano'}>
            {status}
          </Tag>
        ),
      })),
    },
    {
      title: '2a Semana',
      children: listaDias.slice(7, 14).map((dia) => ({
        title: dia.titulo,
        dataIndex: dia.key,
        key: dia.key,
        align: 'center',
//        width: 115,
        // Torna a célula inteira clicável
        onCell: (record) => ({
          onClick: () => alternarSituacao(record.id, dia.key),
          style: { cursor: 'pointer', userSelect: 'none' },
        }),
        render: (status) => (
          <Tag color={status === 'TRAB' ? 'blue' : 'volcano'}>
            {status}
          </Tag>
        ),
      })),
    },
/*    
    ...listaDias.map((dia) => ({
      title: dia.titulo,
      dataIndex: dia.key,
      key: dia.key,
      align: 'center',
      width: 115,
      // Torna a célula inteira clicável
      onCell: (record) => ({
        onClick: () => alternarSituacao(record.id, dia.key),
        style: { cursor: 'pointer', userSelect: 'none' },
      }),
      render: (status) => (
        <Tag color={status === 'TRAB' ? 'blue' : 'volcano'}>
          {status}
        </Tag>
      ),
    })),
*/    
  ];

  // Envia os dados atualizados para o backend usando Axios
  const salvarEscala = async () => {
    
    setLoading(true);
    try {
/*      
      // Substitua pela URL real da sua API
      const response = await axios.post('https://sua-api.com', {
        escala: dados,
      });
*/
      message.success('Escala gravada com sucesso!');
      console.log('Dados enviados:', dados);
      console.log('Resposta da API:', response.data);
    } catch (error) {
      message.error('Erro ao gravar a escala.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <Table
        columns={colunas}
        dataSource={dados}        
        size="small"
        tableLayout="fixed"
        pagination={false}
        bordered
//        scroll={{ x: 'max-content' }}
        scroll={{ x: '100%' }}
        style={{ width: '100%' }}
      />

      <Space style={{ marginTop: 16 }}>
        <Button type="primary" onClick={salvarEscala} loading={loading}>
          Gravar Escala
        </Button>
      </Space>
    </div>
  );

};

export default Teste;
