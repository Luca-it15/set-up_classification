import type { Report } from "../domain.ts";
export const v2Messages = Object.fromEntries(`
Compatibilità condizionali|Conditional compatibility|Compatibilidad condicional|Compatibilité conditionnelle|Bedingte Kompatibilität|Compatibilidade condicional
Client interessato|Affected client|Cliente afectado|Client concerné|Betroffener Client|Cliente afetado
Dipende dalla modalità del client. Applicazione al task non confermata.|Depends on the client mode. Applicability to the task is unconfirmed.|Depende del modo del cliente. Aplicación a la tarea sin confirmar.|Dépend du mode du client. Application à la tâche non confirmée.|Hängt vom Clientmodus ab. Anwendung auf die Aufgabe unbestätigt.|Depende do modo do cliente. Aplicação à tarefa não confirmada.
Descrizione|Description|Descripción|Description|Beschreibung|Descrição
Checklist statica|Static checklist|Lista estática|Checklist statique|Statische Checkliste|Lista estática
Valutazione|Assessment|Evaluación|Évaluation|Bewertung|Avaliação
Esecuzioni|Runs|Ejecuciones|Exécutions|Ausführungen|Execuções
Descrivi il tuo setup AI|Describe your AI setup|Describe tu configuración de IA|Décrivez votre configuration IA|KI-Setup beschreiben|Descreva sua configuração de IA
Genera AWDF 2.0 con awdf-describe e importa la descrizione.|Generate AWDF 2.0 with awdf-describe and import the description.|Genera AWDF 2.0 con awdf-describe e importa la descripción.|Générez AWDF 2.0 avec awdf-describe et importez la description.|AWDF 2.0 mit awdf-describe erzeugen und die Beschreibung importieren.|Gere AWDF 2.0 com awdf-describe e importe a descrição.
Carica esempio|Load example|Cargar ejemplo|Charger un exemple|Beispiel laden|Carregar exemplo
Espandi elementi|Expand elements|Expandir elementos|Développer les éléments|Elemente erweitern|Expandir elementos
Panoramica|Overview|Resumen|Vue d’ensemble|Übersicht|Visão geral
Cerca elementi|Search elements|Buscar elementos|Rechercher des éléments|Elemente suchen|Pesquisar elementos
Nessun elemento corrisponde ai filtri.|No elements match the filters.|Ningún elemento coincide con los filtros.|Aucun élément ne correspond aux filtres.|Keine Elemente entsprechen den Filtern.|Nenhum elemento corresponde aos filtros.
Seleziona una componente o un collegamento.|Select a component or connection.|Selecciona un componente o conexión.|Sélectionnez un composant ou un lien.|Komponente oder Verbindung auswählen.|Selecione um componente ou ligação.
Organizzazione dei collegamenti…|Arranging connections…|Organizando conexiones…|Organisation des liens…|Verbindungen werden angeordnet…|Organizando ligações…
Layout non disponibile|Layout unavailable|Diseño no disponible|Disposition indisponible|Layout nicht verfügbar|Layout indisponível
Valutazione delle istruzioni|Instruction assessment|Evaluación de instrucciones|Évaluation des instructions|Bewertung der Anweisungen|Avaliação de instruções
Esecuzioni osservate|Observed runs|Ejecuciones observadas|Exécutions observées|Beobachtete Ausführungen|Execuções observadas
Punteggi contestuali e consigli con prove.|Contextual scores and evidence-backed advice.|Puntuaciones contextuales y consejos con pruebas.|Scores contextuels et conseils avec preuves.|Kontextbezogene Bewertungen und belegte Empfehlungen.|Pontuações contextuais e conselhos com evidências.
Eventi raccolti e confronto con le prescrizioni.|Collected events and comparison with instructions.|Eventos recopilados y comparación con instrucciones.|Événements collectés et comparaison aux instructions.|Erfasste Ereignisse und Vergleich mit Anweisungen.|Eventos recolhidos e comparação com instruções.
Importa valutazione|Import assessment|Importar evaluación|Importer une évaluation|Bewertung importieren|Importar avaliação
Importa esecuzione|Import run|Importar ejecución|Importer une exécution|Ausführung importieren|Importar execução
Nessun risultato importato|No result imported|Ningún resultado importado|Aucun résultat importé|Kein Ergebnis importiert|Nenhum resultado importado
Invoca la skill nel tuo tool AI e importa il JSON prodotto.|Invoke the skill in your AI tool and import its JSON.|Invoca la skill en tu herramienta de IA e importa su JSON.|Invoquez la skill dans votre outil IA et importez son JSON.|Skill im KI-Tool aufrufen und die JSON-Datei importieren.|Invoque a skill na ferramenta de IA e importe seu JSON.
Chiarezza|Clarity|Claridad|Clarté|Klarheit|Clareza
Coerenza|Consistency|Coherencia|Cohérence|Konsistenz|Coerência
Applicabilità|Applicability|Aplicabilidad|Applicabilité|Anwendbarkeit|Aplicabilidade
Verificabilità|Verifiability|Verificabilidad|Vérifiabilité|Überprüfbarkeit|Verificabilidade
Versione catalogo|Catalog version|Versión del catálogo|Version du catalogue|Katalogversion|Versão do catálogo
Parziale|Partial|Parcial|Partiel|Teilweise|Parcial
Origine|Origin|Origen|Origine|Herkunft|Origem
Completato quando:|Complete when:|Completado cuando:|Terminé lorsque :|Abgeschlossen wenn:|Concluído quando:
Dati evento|Event data|Datos del evento|Données de l’événement|Ereignisdaten|Dados do evento
Nessun evento osservato.|No events observed.|Ningún evento observado.|Aucun événement observé.|Keine Ereignisse beobachtet.|Nenhum evento observado.
Simulazione statica: nessun tool viene eseguito.|Static simulation: no tool is executed.|Simulación estática: no se ejecuta ninguna herramienta.|Simulation statique : aucun outil n’est exécuté.|Statische Simulation: Es wird kein Tool ausgeführt.|Simulação estática: nenhuma ferramenta é executada.
Nessun componente candidato.|No candidate components.|Ningún componente candidato.|Aucun composant candidat.|Keine infrage kommenden Komponenten.|Nenhum componente candidato.
Controlli sulla descrizione|Description checks|Controles de la descripción|Contrôles de la description|Prüfung der Beschreibung|Verificações da descrição
Esempio dimostrativo caricato.|Demonstration example loaded.|Ejemplo demostrativo cargado.|Exemple de démonstration chargé.|Demonstrationsbeispiel geladen.|Exemplo demonstrativo carregado.
Pagine degli elementi|Element pages|Páginas de elementos|Pages des éléments|Elementseiten|Páginas de elementos
Categoria|Category|Categoría|Catégorie|Kategorie|Categoria
Tool principale|Primary tool|Herramienta principal|Outil principal|Hauptwerkzeug|Ferramenta principal
Tool rilevato|Detected tool|Herramienta detectada|Outil détecté|Erkanntes Werkzeug|Ferramenta detectada
Il tuo setup, a colpo d’occhio.|Your setup at a glance.|Tu configuración de un vistazo.|Votre configuration en un coup d’œil.|Dein Setup auf einen Blick.|A tua configuração num relance.
Categorie|Categories|Categorías|Catégories|Kategorien|Categorias
Nome, percorso o istruzione|Name, path or instruction|Nombre, ruta o instrucción|Nom, chemin ou instruction|Name, Pfad oder Anweisung|Nome, caminho ou instrução
Relazioni|Relationships|Relaciones|Relations|Beziehungen|Relações
Tutte|All|Todas|Toutes|Alle|Todas
Reset|Reset|Restablecer|Réinitialiser|Zurücksetzen|Repor
Tutti gli elementi|All elements|Todos los elementos|Tous les éléments|Alle Elemente|Todos os elementos
ESPLORA|EXPLORE|EXPLORAR|EXPLORER|ERKUNDEN|EXPLORAR
PANORAMICA|OVERVIEW|VISTA GENERAL|VUE D’ENSEMBLE|ÜBERSICHT|VISÃO GERAL
Tool e capacità del setup|Setup tools and capabilities|Herramientas y capacidades|Outils et capacités|Werkzeuge und Fähigkeiten|Ferramentas e capacidades
Una pagina alla volta. Seleziona un elemento per leggere istruzioni e prove.|One page at a time. Select an element to read instructions and evidence.|Una página a la vez. Selecciona un elemento para leer instrucciones y pruebas.|Une page à la fois. Sélectionnez un élément pour lire ses instructions et preuves.|Eine Seite nach der anderen. Wähle ein Element für Anweisungen und Belege.|Uma página de cada vez. Seleciona um elemento para ler instruções e evidências.
Seleziona una categoria, poi esplora i suoi elementi.|Select a category, then explore its elements.|Selecciona una categoría y explora sus elementos.|Sélectionnez une catégorie, puis explorez ses éléments.|Wähle eine Kategorie und erkunde ihre Elemente.|Seleciona uma categoria e explora os seus elementos.
Focus collegamenti|Focus connections|Enfocar conexiones|Cibler les connexions|Verbindungen fokussieren|Focar ligações
collegamenti visibili|visible connections|conexiones visibles|connexions visibles|sichtbare Verbindungen|ligações visíveis
collegamenti tra gruppi|connections between groups|conexiones entre grupos|connexions entre groupes|Verbindungen zwischen Gruppen|ligações entre grupos
Trascina per spostarti · rotella per lo zoom|Drag to pan · scroll to zoom|Arrastra para mover · rueda para ampliar|Glissez pour déplacer · molette pour zoomer|Ziehen zum Verschieben · Scrollen zum Zoomen|Arrasta para mover · roda para ampliar
Dettagli|Details|Detalles|Détails|Details|Detalhes
DETTAGLI E PROVE|DETAILS AND EVIDENCE|DETALLES Y PRUEBAS|DÉTAILS ET PREUVES|DETAILS UND BELEGE|DETALHES E EVIDÊNCIAS
Collegamenti del gruppo|Group connections|Conexiones del grupo|Connexions du groupe|Gruppenverbindungen|Ligações do grupo
relazioni originali, ognuna con le proprie prove.|original relationships, each with its evidence.|relaciones originales, cada una con sus pruebas.|relations originales, chacune avec ses preuves.|ursprüngliche Beziehungen, jede mit ihren Belegen.|relações originais, cada uma com as suas evidências.
Esplora categoria|Explore category|Explorar categoría|Explorer la catégorie|Kategorie erkunden|Explorar categoria
Da dove vuoi partire?|Where do you want to start?|¿Por dónde quieres empezar?|Par où voulez-vous commencer ?|Wo möchtest du anfangen?|Por onde queres começar?
Scegli il tool|Choose the tool|Elige la herramienta|Choisissez l’outil|Werkzeug wählen|Escolhe a ferramenta
Filtra le capacità collegate al tuo assistente.|Filter capabilities linked to your assistant.|Filtra las capacidades de tu asistente.|Filtrez les capacités liées à votre assistant.|Filtere die Fähigkeiten deines Assistenten.|Filtra as capacidades do teu assistente.
Apri una categoria|Open a category|Abre una categoría|Ouvrez une catégorie|Kategorie öffnen|Abre uma categoria
Skills, regole, plugin e server restano separati.|Skills, rules, plugins and servers stay separate.|Skills, reglas, plugins y servidores separados.|Skills, règles, plugins et serveurs restent séparés.|Skills, Regeln, Plugins und Server bleiben getrennt.|Skills, regras, plugins e servidores separados.
Leggi le prove|Read the evidence|Lee las pruebas|Lisez les preuves|Belege lesen|Lê as evidências
Seleziona un elemento o una linea per risalire alla fonte.|Select an element or a line to trace its source.|Selecciona un elemento o una línea para ver su fuente.|Sélectionnez un élément ou une ligne pour retrouver sa source.|Wähle ein Element oder eine Linie für die Quelle.|Seleciona um elemento ou uma linha para ver a sua fonte.
Disponibile non significa eseguito. La mappa descrive il setup; le esecuzioni osservate hanno una vista dedicata.|Available does not mean executed. The map describes the setup; observed runs have a dedicated view.|Disponible no significa ejecutado. El mapa describe la configuración; las ejecuciones observadas tienen su propia vista.|Disponible ne signifie pas exécuté. La carte décrit la configuration ; les exécutions observées ont une vue dédiée.|Verfügbar bedeutet nicht ausgeführt. Die Karte beschreibt das Setup; beobachtete Ausführungen haben eine eigene Ansicht.|Disponível não significa executado. O mapa descreve a configuração; as execuções observadas têm uma vista própria.
Dedotto dalle cartelle|Inferred from folders|Deducido de carpetas|Déduit des dossiers|Aus Ordnern abgeleitet|Inferido das pastas
Rilevato nel workspace|Found in workspace|Detectado en el workspace|Détecté dans le workspace|Im Workspace erkannt|Detetado no workspace
Dichiarato nelle impostazioni|Declared in settings|Declarado en ajustes|Déclaré dans les paramètres|In Einstellungen angegeben|Declarado nas definições
Come è stato riconosciuto|How it was identified|Cómo se identificó|Comment il a été identifié|Wie es erkannt wurde|Como foi identificado
I file del workspace indicano un setup; installazione ed esecuzione del client non sono verificate.|Workspace files indicate a setup; client installation and execution are unverified.|Los archivos indican una configuración; instalación y ejecución sin verificar.|Les fichiers indiquent une configuration ; installation et exécution non vérifiées.|Dateien weisen auf ein Setup hin; Installation und Ausführung sind ungeprüft.|Os ficheiros indicam uma configuração; instalação e execução não verificadas.
Cartella dedicata|Dedicated folder|Carpeta dedicada|Dossier dédié|Eigener Ordner|Pasta dedicada
File o configurazione|File or configuration|Archivo o configuración|Fichier ou configuration|Datei oder Konfiguration|Ficheiro ou configuração
Collegamenti mostrati|Shown connections|Conexiones mostradas|Connexions affichées|Angezeigte Verbindungen|Ligações apresentadas
Mostra origine|Show origin|Mostrar origen|Afficher l’origine|Ursprung anzeigen|Mostrar origem
Origine del collegamento|Connection origin|Origen de la conexión|Origine de la connexion|Ursprung der Verbindung|Origem da ligação
Identificatore|Identifier|Identificador|Identifiant|Kennung|Identificador
Dedotto dal catalogo delle skill|Inferred from the skill catalog|Deducido del catálogo de skills|Déduit du catalogue de skills|Aus dem Skill-Katalog abgeleitet|Inferido do catálogo de skills
Riferimento nelle istruzioni|Reference in instructions|Referencia en instrucciones|Référence dans les instructions|Verweis in Anweisungen|Referência nas instruções
Relazione registrata nella descrizione|Relationship recorded in the description|Relación registrada en la descripción|Relation enregistrée dans la description|In der Beschreibung erfasste Beziehung|Relação registada na descrição
Fonte|Source|Fuente|Source|Quelle|Fonte
Meccanismo|Mechanism|Mecanismo|Mécanisme|Mechanismus|Mecanismo
Nessun estratto di fonte disponibile per questo collegamento.|No source excerpt available for this connection.|No hay extracto para esta conexión.|Aucun extrait disponible pour cette connexion.|Kein Quellenauszug für diese Verbindung verfügbar.|Nenhum excerto disponível para esta ligação.
Cancella ricerca|Clear search|Borrar búsqueda|Effacer la recherche|Suche löschen|Limpar pesquisa
Pagine dei risultati|Result pages|Páginas de resultados|Pages des résultats|Ergebnisseiten|Páginas de resultados
risultati|results|resultados|résultats|Ergebnisse|resultados
Nessun contenuto disponibile.|No content available.|No hay contenido disponible.|Aucun contenu disponible.|Keine Inhalte verfügbar.|Nenhum conteúdo disponível.
Cerca istruzioni|Search instructions|Buscar instrucciones|Rechercher des instructions|Anweisungen suchen|Pesquisar instruções
Cerca criteri|Search criteria|Buscar criterios|Rechercher des critères|Kriterien suchen|Pesquisar critérios
Cerca eventi|Search events|Buscar eventos|Rechercher des événements|Ereignisse suchen|Pesquisar eventos
Cerca verifiche|Search checks|Buscar verificaciones|Rechercher des vérifications|Prüfungen suchen|Pesquisar verificações
Cerca valutazioni delle istruzioni|Search instruction reviews|Buscar evaluaciones de instrucciones|Rechercher des évaluations d’instructions|Anweisungsbewertungen suchen|Pesquisar avaliações de instruções
Cerca passaggi|Search steps|Buscar pasos|Rechercher des étapes|Schritte suchen|Pesquisar passos
Cerca contratti|Search contracts|Buscar contratos|Rechercher des contrats|Verträge suchen|Pesquisar contratos
Cerca componenti|Search components|Buscar componentes|Rechercher des composants|Komponenten suchen|Pesquisar componentes
Soddisfatto|Satisfied|Cumplido|Satisfait|Erfüllt|Cumprido
Da correggere|Needs correction|Por corregir|À corriger|Zu korrigieren|A corrigir
Prove insufficienti|Insufficient evidence|Pruebas insuficientes|Preuves insuffisantes|Unzureichende Nachweise|Provas insuficientes
Mancante|Missing|Faltante|Manquant|Fehlend|Em falta
Non determinato|Undetermined|Indeterminado|Indéterminé|Unbestimmt|Indeterminado
Valutato|Evaluated|Evaluado|Évalué|Bewertet|Avaliado
Rispettato|Compliant|Respetado|Respecté|Eingehalten|Respeitado
Violato|Violated|Incumplido|Non respecté|Verletzt|Violado
Parziale|Partial|Parcial|Partiel|Teilweise|Parcial
Completo|Complete|Completo|Complet|Vollständig|Completo
Prova nativa|Native evidence|Prueba nativa|Preuve native|Nativer Nachweis|Prova nativa
Dichiarazione|Declaration|Declaración|Déclaration|Erklärung|Declaração
Inferenza|Inference|Inferencia|Inférence|Schlussfolgerung|Inferência
Acquisito|Captured|Capturado|Recueilli|Erfasst|Capturado
Redatto|Redacted|Censurado|Masqué|Geschwärzt|Ocultado
Troncato|Truncated|Truncado|Tronqué|Gekürzt|Truncado
Vai al contenuto|Skip to content|Ir al contenido|Aller au contenu|Zum Inhalt springen|Ir para o conteúdo
Sezioni del report|Report sections|Secciones del informe|Sections du rapport|Berichtsbereiche|Secções do relatório
Caricamento del setup…|Loading setup…|Cargando configuración…|Chargement du setup…|Setup wird geladen…|A carregar configuração…
Validazione del documento…|Validating document…|Validando documento…|Validation du document…|Dokument wird geprüft…|A validar documento…
Impossibile caricare i dati locali. Puoi importare un file o riprovare.|Unable to load local data. Import a file or retry.|No se pudieron cargar los datos locales. Importa un archivo o reintenta.|Impossible de charger les données locales. Importez un fichier ou réessayez.|Lokale Daten konnten nicht geladen werden. Datei importieren oder erneut versuchen.|Não foi possível carregar os dados locais. Importe um ficheiro ou tente novamente.
Scegli un file JSON.|Choose a JSON file.|Elige un archivo JSON.|Choisissez un fichier JSON.|Wählen Sie eine JSON-Datei.|Escolha um ficheiro JSON.
Il file non contiene JSON valido. Controllalo e riprova.|The file contains invalid JSON. Check it and retry.|El archivo contiene JSON inválido. Revísalo y reintenta.|Le fichier contient du JSON invalide. Vérifiez-le et réessayez.|Die Datei enthält ungültiges JSON. Prüfen und erneut versuchen.|O ficheiro contém JSON inválido. Verifique e tente novamente.
Il risultato si riferisce al prompt precedente. Ripeti la simulazione per aggiornarlo.|This result is for the previous prompt. Run the simulation again to update it.|Este resultado corresponde al prompt anterior. Repite la simulación.|Ce résultat concerne le prompt précédent. Relancez la simulation.|Dieses Ergebnis gilt für den vorherigen Prompt. Simulation erneut ausführen.|Este resultado refere-se ao prompt anterior. Repita a simulação.
Modifiche non salvate. Chiudendo, la bozza rimane disponibile in questa sessione.|Unsaved changes. Closing keeps the draft available in this session.|Cambios sin guardar. Al cerrar, el borrador permanece en esta sesión.|Modifications non enregistrées. Le brouillon reste disponible dans cette session.|Ungespeicherte Änderungen. Der Entwurf bleibt nach dem Schließen in dieser Sitzung verfügbar.|Alterações não guardadas. Ao fechar, o rascunho mantém-se nesta sessão.
Impostazioni salvate|Settings saved|Configuración guardada|Paramètres enregistrés|Einstellungen gespeichert|Definições guardadas
Sezioni delle impostazioni|Settings sections|Secciones de configuración|Sections des paramètres|Einstellungsbereiche|Secções das definições
Assegna un nome al componente.|Name this component.|Asigna un nombre al componente.|Nommez ce composant.|Benennen Sie diese Komponente.|Atribua um nome ao componente.
Inserisci un percorso assoluto valido.|Enter a valid absolute path.|Introduce una ruta absoluta válida.|Saisissez un chemin absolu valide.|Geben Sie einen gültigen absoluten Pfad ein.|Introduza um caminho absoluto válido.
Nessun componente candidato.|No candidate components.|No hay componentes candidatos.|Aucun composant candidat.|Keine infrage kommenden Komponenten.|Nenhum componente candidato.
`.trim().split('\n').map(row=>{const [key,...translations]=row.split('|');return [key,translations];}));
