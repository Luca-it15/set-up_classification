import type { Report } from "../domain.ts";
// Italian source keys with English, Spanish, French, German and Portuguese UI copy.
export const featureMessages = Object.fromEntries(`
File di istruzioni generato.|Instruction file generated.|Archivo de instrucciones generado.|Fichier d’instructions généré.|Anweisungsdatei erstellt.|Ficheiro de instruções gerado.
Download non riuscito. La bozza è conservata: riprova.|Download failed. Your draft is preserved: try again.|Error de descarga. El borrador se conserva: inténtalo de nuevo.|Échec du téléchargement. Le brouillon est conservé : réessayez.|Download fehlgeschlagen. Der Entwurf bleibt erhalten: erneut versuchen.|A descarga falhou. O rascunho foi mantido: tente novamente.
Costruisci il tuo setup|Build your setup|Construye tu configuración|Construisez votre configuration|Setup zusammenstellen|Crie a sua configuração
Scegli il tool AI, aggiungi le componenti e definisci quando usarle.|Choose the AI tool, add components and define when to use them.|Elige la herramienta de IA, añade componentes y define cuándo usarlos.|Choisissez l’outil IA, ajoutez les composants et définissez quand les utiliser.|KI-Tool wählen, Komponenten hinzufügen und Einsatzbedingungen festlegen.|Escolha a ferramenta de IA, adicione componentes e defina quando os usar.
Bozza conservata in questa scheda|Draft saved in this tab|Borrador guardado en esta pestaña|Brouillon conservé dans cet onglet|Entwurf in diesem Tab gespeichert|Rascunho guardado neste separador
Bozza in memoria: esportala prima di chiudere|Draft in memory: export before closing|Borrador en memoria: expórtalo antes de cerrar|Brouillon en mémoire : exportez avant de fermer|Entwurf im Speicher: vor dem Schließen exportieren|Rascunho em memória: exporte antes de fechar
Tool AI e obiettivo|AI tool and objective|Herramienta de IA y objetivo|Outil IA et objectif|KI-Tool und Ziel|Ferramenta de IA e objetivo
Tool AI|AI tool|Herramienta de IA|Outil IA|KI-Tool|Ferramenta de IA
Nome del setup|Setup name|Nombre de la configuración|Nom de la configuration|Setup-Name|Nome da configuração
Obiettivo|Objective|Objetivo|Objectif|Ziel|Objetivo
Dal report corrente|From the current report|Del informe actual|Depuis le rapport actuel|Aus dem aktuellen Bericht|Do relatório atual
Scegli una componente|Choose a component|Elige un componente|Choisissez un composant|Komponente wählen|Escolha um componente
Aggiungi dal report|Add from report|Añadir del informe|Ajouter depuis le rapport|Aus Bericht hinzufügen|Adicionar do relatório
Nessuna componente. Aggiungi una skill, una knowledge base o un’integrazione.|No components yet. Add a skill, knowledge base or integration.|Sin componentes. Añade una habilidad, base de conocimiento o integración.|Aucun composant. Ajoutez une compétence, une base de connaissances ou une intégration.|Noch keine Komponenten. Skill, Wissensbasis oder Integration hinzufügen.|Sem componentes. Adicione uma competência, base de conhecimento ou integração.
Nuova componente|New component|Nuevo componente|Nouveau composant|Neue Komponente|Novo componente
Rimuovi componente|Remove component|Quitar componente|Retirer le composant|Komponente entfernen|Remover componente
Rimuovi|Remove|Quitar|Retirer|Entfernen|Remover
Nome componente|Component name|Nombre del componente|Nom du composant|Komponentenname|Nome do componente
Percorso o identificatore|Path or identifier|Ruta o identificador|Chemin ou identifiant|Pfad oder Kennung|Caminho ou identificador
Per file e skill usa il percorso; per MCP e plugin usa il nome configurato nel tool.|For files and skills use the path; for MCP and plugins use the name configured in the tool.|Para archivos y habilidades usa la ruta; para MCP y plugins usa el nombre configurado.|Pour les fichiers et compétences, utilisez le chemin ; pour MCP et les plugins, le nom configuré.|Für Dateien und Skills den Pfad verwenden; für MCP und Plugins den konfigurierten Namen.|Para ficheiros e competências use o caminho; para MCP e plugins use o nome configurado.
Quando usarla (opzionale)|When to use it (optional)|Cuándo usarlo (opcional)|Quand l’utiliser (facultatif)|Wann verwenden (optional)|Quando usar (opcional)
Lascia vuoto per prescriverne l’uso in ogni attività.|Leave empty to require it for every task.|Déjalo vacío para requerirlo en cada tarea.|Laissez vide pour l’imposer à chaque tâche.|Leer lassen, um die Nutzung für jede Aufgabe vorzuschreiben.|Deixe vazio para exigir o uso em todas as tarefas.
Aggiungi componente|Add component|Añadir componente|Ajouter un composant|Komponente hinzufügen|Adicionar componente
Annulla rimozione|Undo removal|Deshacer eliminación|Annuler le retrait|Entfernen rückgängig machen|Anular remoção
Anteprima del file|File preview|Vista previa del archivo|Aperçu du fichier|Dateivorschau|Pré-visualização do ficheiro
Salva il file nella radice del progetto. Rivedilo prima di unirlo a istruzioni già presenti.|Save the file in the project root. Review it before merging with existing instructions.|Guarda el archivo en la raíz del proyecto. Revísalo antes de combinarlo con instrucciones existentes.|Enregistrez le fichier à la racine du projet. Relisez-le avant de le fusionner avec les instructions existantes.|Datei im Projektstamm speichern. Vor dem Zusammenführen mit bestehenden Anweisungen prüfen.|Guarde o ficheiro na raiz do projeto. Reveja-o antes de o juntar a instruções existentes.
Anteprima istruzioni|Instructions preview|Vista previa de instrucciones|Aperçu des instructions|Anweisungsvorschau|Pré-visualização das instruções
Completa nome e componenti per visualizzare le istruzioni.|Complete the name and components to preview instructions.|Completa el nombre y los componentes para ver las instrucciones.|Complétez le nom et les composants pour afficher les instructions.|Name und Komponenten ausfüllen, um die Anweisungen anzuzeigen.|Preencha o nome e os componentes para ver as instruções.
Scarica|Download|Descargar|Télécharger|Herunterladen|Descarregar
Il file collega le risorse al tool; non installa plugin né configura MCP.|The file links resources to the tool; it does not install plugins or configure MCP.|El archivo vincula recursos a la herramienta; no instala plugins ni configura MCP.|Le fichier relie les ressources à l’outil ; il n’installe pas de plugins et ne configure pas MCP.|Die Datei verknüpft Ressourcen mit dem Tool; sie installiert keine Plugins und konfiguriert kein MCP.|O ficheiro liga os recursos à ferramenta; não instala plugins nem configura MCP.
Export completato.|Export complete.|Exportación completada.|Export terminé.|Export abgeschlossen.|Exportação concluída.
Download non riuscito. Riprova.|Download failed. Try again.|Error de descarga. Inténtalo de nuevo.|Échec du téléchargement. Réessayez.|Download fehlgeschlagen. Erneut versuchen.|A descarga falhou. Tente novamente.
Condividi il setup|Share the setup|Compartir la configuración|Partager la configuration|Setup teilen|Partilhar a configuração
HTML include mappa, descrizioni e collegamenti, consultabili offline. PNG include la mappa completa e l’elenco degli elementi.|HTML includes the map, descriptions and relationships for offline viewing. PNG includes the full map and element list.|HTML incluye el mapa, las descripciones y las relaciones sin conexión. PNG incluye el mapa completo y la lista de elementos.|HTML inclut la carte, les descriptions et les relations hors ligne. PNG inclut la carte complète et la liste des éléments.|HTML enthält Karte, Beschreibungen und Beziehungen für die Offline-Ansicht. PNG enthält die vollständige Karte und Elementliste.|HTML inclui o mapa, descrições e relações para consulta offline. PNG inclui o mapa completo e a lista de elementos.
Includi i percorsi dei componenti|Include component paths|Incluir rutas de componentes|Inclure les chemins des composants|Komponentenpfade einschließen|Incluir caminhos dos componentes
Nomi e descrizioni rimangono nel file. Controllali prima di condividerlo.|Names and descriptions remain in the file. Review them before sharing.|Los nombres y descripciones permanecen en el archivo. Revísalos antes de compartirlo.|Les noms et descriptions restent dans le fichier. Vérifiez-les avant le partage.|Namen und Beschreibungen bleiben in der Datei. Vor dem Teilen prüfen.|Os nomes e descrições ficam no ficheiro. Reveja-os antes de partilhar.
Impossibile preparare il setup. Importa un report valido e riprova.|Unable to prepare the setup. Import a valid report and try again.|No se puede preparar la configuración. Importa un informe válido e inténtalo de nuevo.|Impossible de préparer la configuration. Importez un rapport valide et réessayez.|Setup konnte nicht vorbereitet werden. Gültigen Bericht importieren und erneut versuchen.|Não foi possível preparar a configuração. Importe um relatório válido e tente novamente.
Preparazione del file…|Preparing file…|Preparando archivo…|Préparation du fichier…|Datei wird vorbereitet…|A preparar o ficheiro…
Il file esportato non richiede il sito né una connessione.|The exported file needs neither the site nor a connection.|El archivo exportado no necesita el sitio ni conexión.|Le fichier exporté ne nécessite ni le site ni une connexion.|Die exportierte Datei benötigt weder die Website noch eine Verbindung.|O ficheiro exportado não precisa do site nem de ligação.
Esporta HTML|Export HTML|Exportar HTML|Exporter HTML|HTML exportieren|Exportar HTML
Esporta PNG|Export PNG|Exportar PNG|Exporter PNG|PNG exportieren|Exportar PNG
Scegli il tool AI.|Choose the AI tool.|Elige la herramienta de IA.|Choisissez l’outil IA.|KI-Tool wählen.|Escolha a ferramenta de IA.
Assegna un nome al setup.|Name your setup.|Asigna un nombre a la configuración.|Nommez la configuration.|Setup benennen.|Dê um nome à configuração.
Aggiungi almeno una componente.|Add at least one component.|Añade al menos un componente.|Ajoutez au moins un composant.|Mindestens eine Komponente hinzufügen.|Adicione pelo menos um componente.
Scegli un tipo valido.|Choose a valid type.|Elige un tipo válido.|Choisissez un type valide.|Gültigen Typ wählen.|Escolha um tipo válido.
Assegna un nome alla componente.|Name the component.|Asigna un nombre al componente.|Nommez le composant.|Komponente benennen.|Dê um nome ao componente.
Inserisci un percorso o identificatore su una sola riga, senza backtick.|Enter a path or identifier on one line, without backticks.|Introduce una ruta o identificador en una línea, sin acentos graves.|Saisissez un chemin ou identifiant sur une ligne, sans accents graves.|Pfad oder Kennung in einer Zeile ohne Backticks eingeben.|Introduza um caminho ou identificador numa linha, sem acentos graves.
Componenti e regole di utilizzo|Components and usage rules|Componentes y reglas de uso|Composants et règles d’utilisation|Komponenten und Nutzungsregeln|Componentes e regras de utilização
I percorsi sono relativi alla cartella che contiene questo file, salvo riferimenti assoluti espliciti.|Paths are relative to the folder containing this file unless explicitly absolute.|Las rutas son relativas a la carpeta de este archivo, salvo referencias absolutas explícitas.|Les chemins sont relatifs au dossier de ce fichier, sauf références absolues explicites.|Pfade sind relativ zum Ordner dieser Datei, sofern nicht ausdrücklich absolut.|Os caminhos são relativos à pasta deste ficheiro, salvo referências absolutas explícitas.
Leggi|Read|Lee|Lisez|Lies|Leia
Usa|Use|Usa|Utilisez|Verwende|Use
Quando|When|Cuando|Quand|Wenn|Quando
Usa questa risorsa solo se disponibile nel runtime; se manca, segnala la configurazione necessaria senza simularne l’esecuzione.|Use this resource only if available in the runtime; otherwise report the required configuration without simulating execution.|Usa este recurso solo si está disponible; si falta, indica la configuración necesaria sin simular la ejecución.|Utilisez cette ressource uniquement si elle est disponible ; sinon, signalez la configuration nécessaire sans simuler l’exécution.|Ressource nur verwenden, wenn sie zur Laufzeit verfügbar ist; andernfalls benötigte Konfiguration melden, ohne Ausführung zu simulieren.|Use este recurso apenas se estiver disponível; caso contrário, indique a configuração necessária sem simular a execução.
Disponibilità e verifica|Availability and verification|Disponibilidad y verificación|Disponibilité et vérification|Verfügbarkeit und Prüfung|Disponibilidade e verificação
Se una risorsa non è accessibile, segnalalo prima di procedere con attività che ne dipendono.|If a resource is inaccessible, report it before proceeding with dependent tasks.|Si un recurso no es accesible, indícalo antes de continuar con tareas que dependan de él.|Si une ressource est inaccessible, signalez-le avant de poursuivre les tâches qui en dépendent.|Nicht zugängliche Ressourcen melden, bevor abhängige Aufgaben fortgesetzt werden.|Se um recurso não estiver acessível, indique-o antes de continuar com tarefas dependentes.
Queste istruzioni non installano plugin, non configurano server MCP e non cambiano il modello del runtime.|These instructions do not install plugins, configure MCP servers or change the runtime model.|Estas instrucciones no instalan plugins, configuran servidores MCP ni cambian el modelo.|Ces instructions n’installent pas de plugins, ne configurent pas de serveurs MCP et ne changent pas le modèle.|Diese Anweisungen installieren keine Plugins, konfigurieren keine MCP-Server und ändern nicht das Laufzeitmodell.|Estas instruções não instalam plugins, configuram servidores MCP nem alteram o modelo.
Tool AI non determinato|AI tool undetermined|Herramienta de IA sin determinar|Outil IA indéterminé|KI-Tool nicht bestimmt|Ferramenta de IA indeterminada
Inventario della mappa|Map inventory|Inventario del mapa|Inventaire de la carte|Karteninventar|Inventário do mapa
Nessuna componente nel report.|No components in the report.|Sin componentes en el informe.|Aucun composant dans le rapport.|Keine Komponenten im Bericht.|Sem componentes no relatório.
Configurazione e prescrizioni non dimostrano esecuzione o successo.|Configuration and instructions do not prove execution or success.|La configuración y las instrucciones no demuestran ejecución ni éxito.|La configuration et les instructions ne prouvent ni l’exécution ni la réussite.|Konfiguration und Anweisungen belegen weder Ausführung noch Erfolg.|A configuração e as instruções não comprovam execução nem sucesso.
Setup condiviso · consultabile offline|Shared setup · available offline|Configuración compartida · disponible sin conexión|Configuration partagée · consultable hors ligne|Geteiltes Setup · offline verfügbar|Configuração partilhada · disponível offline
Collegamenti|Relationships|Relaciones|Relations|Beziehungen|Relações
Setup troppo grande per un PNG leggibile. Usa HTML per conservarlo completo.|Setup too large for a readable PNG. Use HTML to keep it complete.|Configuración demasiado grande para un PNG legible. Usa HTML para conservarla completa.|Configuration trop grande pour un PNG lisible. Utilisez HTML pour la conserver intégralement.|Setup zu groß für ein lesbares PNG. HTML verwenden, um alles zu erhalten.|Configuração demasiado grande para um PNG legível. Use HTML para a manter completa.
Impossibile creare il PNG. Riprova oppure esporta HTML.|Unable to create PNG. Try again or export HTML.|No se puede crear el PNG. Reintenta o exporta HTML.|Impossible de créer le PNG. Réessayez ou exportez en HTML.|PNG konnte nicht erstellt werden. Erneut versuchen oder HTML exportieren.|Não foi possível criar o PNG. Tente novamente ou exporte HTML.
Behavior contract|Behavior contract|Contrato de comportamiento|Contrat de comportement|Verhaltensvertrag|Contrato de comportamento
Knowledge base|Knowledge base|Base de conocimiento|Base de connaissances|Wissensbasis|Base de conhecimento
Documento|Document|Documento|Document|Dokument|Documento
Skill|Skill|Habilidad|Compétence|Skill|Competência
Agent|Agent|Agente|Agent|Agent|Agente
Plugin|Plugin|Plugin|Plugin|Plugin|Plugin
MCP server|MCP server|Servidor MCP|Serveur MCP|MCP-Server|Servidor MCP
Modello|Model|Modelo|Modèle|Modell|Modelo
Prompt|Prompt|Prompt|Prompt|Prompt|Prompt
Workflow|Workflow|Flujo de trabajo|Flux de travail|Workflow|Fluxo de trabalho
Repository|Repository|Repositorio|Dépôt|Repository|Repositório
Servizio|Service|Servicio|Service|Dienst|Serviço
Configurazione|Configuration|Configuración|Configuration|Konfiguration|Configuração
Validazione|Validation|Validación|Validation|Validierung|Validação
Altro|Other|Otro|Autre|Sonstiges|Outro
Setup builder|Setup builder|Constructor de configuración|Constructeur de configuration|Setup-Builder|Construtor de configuração
Condividi setup|Share setup|Compartir configuración|Partager la configuration|Setup teilen|Partilhar configuração
Costruisci senza scansione|Build without scanning|Construir sin escanear|Construire sans analyse|Ohne Scan erstellen|Criar sem análise
Prescritto|Prescribed|Prescrito|Prescrit|Vorgeschrieben|Prescrito
Configurato|Configured|Configurado|Configuré|Konfiguriert|Configurado
Osservato|Observed|Observado|Observé|Beobachtet|Observado
Collegamenti aggregati|Aggregated links|Enlaces agrupados|Liens agrégés|Gebündelte Verbindungen|Ligações agregadas
Gruppo|Group|Grupo|Groupe|Gruppe|Grupo
Nodi|Nodes|Nodos|Nœuds|Knoten|Nós
Verificato|Verified|Verificado|Vérifié|Verifiziert|Verificado
Parzialmente verificato|Partially verified|Verificado parcialmente|Partiellement vérifié|Teilweise verifiziert|Parcialmente verificado
Solo dichiarato|Declared only|Solo declarado|Déclaré uniquement|Nur deklariert|Apenas declarado
Inferito|Inferred|Inferido|Inféré|Abgeleitet|Inferido
Non verificato|Not verified|No verificado|Non vérifié|Nicht verifiziert|Não verificado
Vai alla mappa|Go to map|Ir al mapa|Aller à la carte|Zur Karte|Ir para o mapa
Navigazione del report|Report navigation|Navegación del informe|Navigation du rapport|Berichtsnavigation|Navegação do relatório
Componenti fuori mappa|Components outside the map|Componentes fuera del mapa|Composants hors carte|Komponenten außerhalb der Karte|Componentes fora do mapa
Seleziona un nodo per aprire i suoi componenti.|Select a node to open its components.|Selecciona un nodo para abrir sus componentes.|Sélectionnez un nœud pour ouvrir ses composants.|Knoten auswählen, um seine Komponenten zu öffnen.|Selecione um nó para abrir os seus componentes.
Legenda dei collegamenti|Relationship legend|Leyenda de relaciones|Légende des relations|Legende der Beziehungen|Legenda das relações
Categorie dei componenti|Component categories|Categorías de componentes|Catégories de composants|Komponentenkategorien|Categorias dos componentes
Nessun collegamento nel report.|No relationships in the report.|No hay relaciones en el informe.|Aucune relation dans le rapport.|Keine Beziehungen im Bericht.|Sem relações no relatório.
Seleziona il tool AI da esplorare|Select the AI tool to explore|Selecciona la herramienta de IA para explorar|Sélectionnez l’outil IA à explorer|KI-Tool zur Erkundung auswählen|Selecione a ferramenta de IA a explorar
Vista d’insieme|Overview|Vista general|Vue d’ensemble|Gesamtübersicht|Vista geral
Componenti collegate a|Components linked to|Componentes vinculados a|Composants liés à|Komponenten verbunden mit|Componentes ligados a
Wiki rilevate nella scansione|Wikis found in the scan|Wikis detectadas en el análisis|Wikis détectés lors de l’analyse|Beim Scan gefundene Wikis|Wikis encontrados na análise
La presenza della wiki non dimostra un collegamento al tool selezionato.|A wiki found in the workspace is not proof of a link to the selected tool.|La presencia de la wiki no demuestra una conexión con la herramienta seleccionada.|La présence du wiki ne prouve pas un lien avec l’outil sélectionné.|Ein gefundenes Wiki belegt keine Verbindung zum ausgewählten Tool.|A presença da wiki não demonstra uma ligação à ferramenta selecionada.
Collegato al tool selezionato|Linked to the selected tool|Vinculado a la herramienta seleccionada|Lié à l’outil sélectionné|Mit dem ausgewählten Tool verbunden|Ligado à ferramenta selecionada
Nel perimetro del tool selezionato|Within the selected tool’s scope|En el ámbito de la herramienta seleccionada|Dans le périmètre de l’outil sélectionné|Im Bereich des ausgewählten Tools|No âmbito da ferramenta selecionada
Collegamento al tool non rilevato|No link to the tool found|No se detectó vínculo con la herramienta|Aucun lien avec l’outil détecté|Keine Verbindung zum Tool gefunden|Nenhuma ligação à ferramenta detetada
Le risorse scansionate senza collegamento restano nella sezione Wiki rilevate.|Scanned resources without a link remain in the Found wikis section.|Los recursos analizados sin vínculo permanecen en Wikis detectadas.|Les ressources analysées sans lien restent dans la section Wikis détectés.|Gescannte Ressourcen ohne Verbindung bleiben unter Gefundene Wikis.|Os recursos analisados sem ligação permanecem em Wikis encontrados.
Componenti per tool AI|Components by AI tool|Componentes por herramienta de IA|Composants par outil IA|Komponenten nach KI-Tool|Componentes por ferramenta de IA
Seleziona un tool per trovare le componenti collegate.|Select a tool to find its linked components.|Selecciona una herramienta para encontrar sus componentes vinculados.|Sélectionnez un outil pour trouver ses composants liés.|Tool auswählen, um verbundene Komponenten zu finden.|Selecione uma ferramenta para encontrar os componentes ligados.
Solo componenti nel perimetro del tool; la presenza nel workspace non prova il collegamento.|Only components within this tool’s scope; presence in the workspace does not prove a link.|Solo componentes del ámbito de esta herramienta; su presencia no demuestra un vínculo.|Seuls les composants du périmètre de cet outil ; leur présence ne prouve pas un lien.|Nur Komponenten im Bereich dieses Tools; ihre Präsenz belegt keine Verbindung.|Apenas componentes no âmbito desta ferramenta; a presença não prova uma ligação.
Nessun componente collegato a questo tool.|No components linked to this tool.|No hay componentes vinculados a esta herramienta.|Aucun composant lié à cet outil.|Keine Komponenten mit diesem Tool verbunden.|Nenhum componente ligado a esta ferramenta.
Collegamento rilevato|Link found|Vínculo detectado|Lien détecté|Verbindung gefunden|Ligação encontrada
Collegamento non rilevato|No link found|No se detectó vínculo|Aucun lien détecté|Keine Verbindung gefunden|Nenhuma ligação encontrada
Citata nelle istruzioni del tool · collegamento da verificare|Cited in the tool instructions · link needs verification|Citada en las instrucciones de la herramienta · vínculo por verificar|Citée dans les instructions de l’outil · lien à vérifier|In Tool-Anweisungen erwähnt · Verbindung zu prüfen|Citada nas instruções da ferramenta · ligação por verificar
`.trim().split('\n').map(row => { const [key, ...translations] = row.split('|'); return [key, translations]; }));
