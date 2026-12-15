# Arquitetura do FOX Studio (visão geral)

Uma visão de alto nível. Os detalhes de infraestrutura ficam no repositório privado.

## O caminho de uma tarefa

```mermaid
flowchart TD
    P[Plano<br/>itens pequenos, com dependências] -->|uma pessoa aprova o lote| T[Tarefa<br/>critérios de aceite, escopo, modelo e teto]
    T --> M{Maestro<br/>de quem é a vez?}
    M --> K[Kairos executa<br/>caixa isolada, rede guardada pelo Porteiro]
    K --> L{Lince valida<br/>critérios cumpridos?}
    L -->|sim| V{Vesper revisa<br/>problema grave?}
    L -->|não| E{Escada<br/>ainda há degrau até o teto?}
    E -->|sim, sobe um modelo| K
    E -->|não| F[Para, com o motivo registrado]
    V -->|não| I[Integração<br/>num ramo à parte]
    V -->|sim| S[Segura e chama uma pessoa]
    I --> H[Uma pessoa lê<br/>e junta ao código principal]
```

1. **Plano.** A pessoa dá um objetivo. Uma sessão escreve o plano em itens pequenos, cada um com escopo, critérios de aceite, modelo e as dependências entre eles. A pessoa aprova o plano inteiro de uma vez.
2. **Tarefa.** Cada item aprovado vira uma tarefa no grafo. Uma tarefa só fica disponível quando aquelas de que ela depende terminaram.
3. **Execução no sandbox.** O laço acorda, o Maestro diz de quem é a vez, e o Kairos executa a tarefa numa caixa isolada, com o modelo aprovado para ela.
4. **Validação.** O Lince confere os critérios de aceite numa cópia limpa, com as regras de antes do trabalho. Se a tarefa não passa, a escada sobe um degrau de modelo e tenta de novo, até o teto aprovado.
5. **Revisão.** O Vesper lê a mudança com um modelo diferente do que a escreveu. Se aponta um problema grave, a mudança fica segura e uma pessoa é chamada.
6. **Integração.** O que passou fica num ramo à parte. Uma pessoa lê antes de juntar ao código principal.

Nem todo esse caminho roda hoje. O trecho da tarefa à integração está instalado e em uso. A passagem do plano aprovado para as tarefas está em construção, e um dos níveis do revisor que segura está no código, esperando a instalação. O [README](README.pt-BR.md) diz em que pé está cada parte.

## Os agentes, pelo nome

- **Inteligência Superior GAIA:** o núcleo, o orquestrador geral. É quem roda o laço e chama os outros.
- **Maestro:** o escalonador. Diz de quem é a vez, dentro dos limites de custo, de tempo e de permissão, sem chamar modelo nenhum.
- **Kairos:** o agente que executa. É o Claude Code dentro da caixa isolada, sem poderes de administrador, enxergando só a pasta daquela execução.
- **Porteiro:** a porta da rede do agente. Só deixa passar o destino permitido e registra cada conexão.
- **Lince:** a validação. Confere os critérios de aceite de fora, sem depender de nada que o agente possa ter escrito.
- **Arbiter:** o juiz da cópia em que a validação roda. Cuida para que a régua seja a de antes do trabalho.
- **Watcher:** a sonda. Olha a cópia da validação e diz o que viu; quando não consegue ver, diz que não viu.
- **Vesper:** o revisor. Lê a mudança depois da validação e aponta problemas. Não aprova nada.
- **Huginn:** o mensageiro. É o bot que avisa a pessoa no celular e leva as respostas dela de volta.
- **Muninn:** nome reservado para a memória e o histórico. Ainda não existe.

## As outras peças

- **Grafo de tarefas:** o trabalho é dividido em tarefas com dependências, critérios de aceite e dono. Nenhuma tarefa "acaba" sem os critérios conferidos.
- **Motor de decisão:** olha o estado do projeto e escolhe o próximo passo: seguir, esperar, perguntar a uma pessoa ou parar.
- **Conciliação:** cada conexão que sai da caixa fica registrada, e o registro é comparado com o que o agente relatou.
- **Governança:** papéis separados no banco (quem planeja, quem executa, quem aprova). Toda ação passa por portões no banco, e a credencial humana nunca fica com um processo automático.
- **Backup:** cópia diária cifrada para duas chaves (uma de teste na máquina, outra de desastre guardada fora dela), restaurada e conferida toda noite, enviada para um armazenamento externo com trava contra exclusão, e um alarme quando o último backup bom fica velho demais.

## Os princípios

1. **Medir antes de consertar.** Toda hipótese de falha é reproduzida primeiro.
2. **Prova com controle invertido.** Todo teste de segurança é rodado também sem o conserto, e tem de falhar.
3. **"Não sei" não é "está certo".** Quando o sistema não consegue ver, ele diz que não conseguiu, e não que deu tudo certo.
4. **Lista permitida, e não lista proibida.** O que pode é nomeado; o resto é recusado.
5. **O humano no que é irreversível.** Apagar, publicar, liberar acesso e mexer em dinheiro passam por uma pessoa.
