export const reviewMessages = Object.fromEntries(
  `
Scegli un file AWDF o JSON.|Select an AWDF or JSON file.|Selecciona un archivo AWDF o JSON.|Choisissez un fichier AWDF ou JSON.|AWDF- oder JSON-Datei auswählen.|Selecione um ficheiro AWDF ou JSON.
Documento importato.|Document imported.|Documento importado.|Document importé.|Dokument importiert.|Documento importado.
Nessun setup caricato|No setup loaded|Sin configuración|Aucune configuration chargée|Kein Setup geladen|Sem configuração
Riprova|Retry|Reintentar|Réessayer|Erneut versuchen|Tentar novamente
Importa AWDF|Import AWDF|Importar AWDF|Importer AWDF|AWDF importieren|Importar AWDF
Colore|Color|Color|Couleur|Farbe|Cor
Cartella|Folder|Carpeta|Dossier|Ordner|Pasta
Path cartella|Folder path|Ruta de carpeta|Chemin du dossier|Ordnerpfad|Caminho da pasta
Standard|Standard|Estándar|Standard|Standard|Padrão
Pagina|Page|Página|Page|Seite|Página
Azzera filtri|Clear filters|Borrar filtros|Réinitialiser les filtres|Filter zurücksetzen|Limpar filtros
Necessario|Required|Obligatorio|Obligatoire|Erforderlich|Obrigatório
Descrizione del setup|Setup description|Descripción de la configuración|Description de la configuration|Setup-Beschreibung|Descrição da configuração
Previsione del flusso|Workflow preview|Vista previa del flujo|Aperçu du flux|Ablaufvorschau|Pré-visualização do fluxo
Simula prompt|Simulate prompt|Simular prompt|Simuler le prompt|Prompt simulieren|Simular prompt
Evidenze tecniche|Technical evidence|Evidencia técnica|Éléments techniques|Technische Nachweise|Evidências técnicas
elementi ·|items ·|elementos ·|éléments ·|Elemente ·|elementos ·
aspetti non verificati|unverified aspects|aspectos sin verificar|aspects non vérifiés|ungeprüfte Aspekte|aspetos por verificar
Cambiamenti da valutare|Changes to review|Cambios por evaluar|Modifications à examiner|Zu prüfende Änderungen|Alterações a avaliar
Confronto con|Compared with|Comparación con|Comparaison avec|Vergleich mit|Comparação com
differenze|differences|diferencias|différences|Unterschiede|diferenças
Rimuovi confronto|Remove comparison|Quitar comparación|Supprimer la comparaison|Vergleich entfernen|Remover comparação
Lo snapshot è cambiato. Controlla anche il contesto e le relazioni.|The snapshot changed. Check the context and relationships too.|La captura ha cambiado. Revisa también el contexto y las relaciones.|L’instantané a changé. Vérifiez aussi le contexte et les relations.|Der Snapshot hat sich geändert. Auch Kontext und Beziehungen prüfen.|O instantâneo mudou. Confira também o contexto e as relações.
Carica una scansione precedente dello stesso progetto e della stessa famiglia di task.|Upload an earlier scan of the same project and task family.|Carga un análisis anterior del mismo proyecto y familia de tareas.|Importez une analyse antérieure du même projet et de la même famille de tâches.|Früheren Scan desselben Projekts und derselben Aufgabenfamilie laden.|Carregue uma análise anterior do mesmo projeto e família de tarefas.
Importazione rifiutata.|Import rejected.|Importación rechazada.|Import refusé.|Import abgelehnt.|Importação rejeitada.
Materialità delle modifiche|Change materiality|Materialidad de los cambios|Importance des modifications|Wesentlichkeit der Änderungen|Materialidade das alterações
Contesto del team|Team context|Contexto del equipo|Contexte de l’équipe|Teamkontext|Contexto da equipa
Modello JSON|JSON template|Plantilla JSON|Modèle JSON|JSON-Vorlage|Modelo JSON
Rimuovi contesto|Remove context|Quitar contexto|Supprimer le contexte|Kontext entfernen|Remover contexto
Per la dashboard compila il modello e caricalo prima di esportare il JSON. Se contiene anche previous, carica prima il report precedente.|For the dashboard, complete and upload the template before exporting JSON. If it includes previous, upload the earlier report first.|Para el panel, completa y carga la plantilla antes de exportar el JSON. Si incluye previous, carga antes el informe anterior.|Pour le tableau de bord, remplissez et importez le modèle avant l’export JSON. Si le champ previous est présent, importez d’abord le rapport précédent.|Für das Dashboard die Vorlage vor dem JSON-Export ausfüllen und hochladen. Bei vorhandenem Feld previous zuerst den früheren Bericht laden.|Para o painel, preencha e carregue o modelo antes de exportar o JSON. Se incluir previous, carregue primeiro o relatório anterior.
Dimensione|Dimension|Dimensión|Dimension|Dimension|Dimensão
Esito|Outcome|Resultado|Résultat|Ergebnis|Resultado
Differenze|Differences|Diferencias|Différences|Unterschiede|Diferenças
Azione suggerita|Suggested action|Acción sugerida|Action suggérée|Empfohlene Maßnahme|Ação sugerida
Riesaminare il rischio|Review risk|Revisar el riesgo|Réexaminer le risque|Risiko prüfen|Rever o risco
Verificare la versione|Check version|Comprobar versión|Vérifier la version|Version prüfen|Verificar versão
Da classificare manualmente ·|Classify manually ·|Clasificar a mano ·|À classer manuellement ·|Manuell einordnen ·|Classificar manualmente ·
Manifest tecnico ·|Technical manifest ·|Manifiesto técnico ·|Manifeste technique ·|Technisches Manifest ·|Manifesto técnico ·
Controlli|Checks|Controles|Contrôles|Prüfungen|Controlos
Regole sui percorsi|Path rules|Reglas de rutas|Règles de chemins|Pfadregeln|Regras de caminhos
Formato JSON ·|JSON format ·|Formato JSON ·|Format JSON ·|JSON-Format ·|Formato JSON ·
Riscontro atteso|Expected result|Resultado esperado|Résultat attendu|Erwartetes Ergebnis|Resultado esperado
Rimuovi regole|Remove rules|Quitar reglas|Supprimer les règles|Regeln entfernen|Remover regras
Prepara la review|Prepare review|Preparar revisión|Préparer la revue|Prüfung vorbereiten|Preparar revisão
Gli export includono nomi e percorsi. Verifica che siano condivisibili.|Exports contain names and paths. Check that you can share them.|Las exportaciones incluyen nombres y rutas. Comprueba si puedes compartirlos.|Les exports contiennent des noms et des chemins. Vérifiez que vous pouvez les partager.|Exporte enthalten Namen und Pfade. Prüfen, ob sie geteilt werden dürfen.|As exportações incluem nomes e caminhos. Verifique se os pode partilhar.
Esporta JSON|Export JSON|Exportar JSON|Exporter JSON|JSON exportieren|Exportar JSON
Scarica nota Markdown|Download Markdown note|Descargar nota Markdown|Télécharger la note Markdown|Markdown-Notiz herunterladen|Transferir nota Markdown
Da confermare|To confirm|Por confirmar|À confirmer|Zu bestätigen|Por confirmar
Variazione dichiarata|Declared change|Cambio declarado|Changement déclaré|Gemeldete Änderung|Alteração declarada
Invariato secondo il team|Unchanged according to the team|Sin cambios según el equipo|Inchangé selon l’équipe|Laut Team unverändert|Sem alterações segundo a equipa
Non determinabile|Undetermined|Indeterminado|Indéterminé|Unbestimmt|Indeterminado
Aggiunto|Added|Añadido|Ajouté|Hinzugefügt|Adicionado
Rimosso|Removed|Eliminado|Supprimé|Entfernt|Removido
Modificato|Modified|Modificado|Modifié|Geändert|Modificado
Inventario statico e hash dei file acquisiti. Relazioni e contenuti non acquisiti richiedono verifica separata.|Static inventory and file hashes. Check uncaptured relationships and content separately.|Inventario estático y hashes de archivos. Revisa por separado las relaciones y contenidos no capturados.|Inventaire statique et empreintes des fichiers. Vérifiez séparément les relations et contenus non collectés.|Statisches Inventar und Datei-Hashes. Nicht erfasste Beziehungen und Inhalte separat prüfen.|Inventário estático e hashes dos ficheiros. Verifique à parte relações e conteúdos não recolhidos.
Un percorso assente può essere fuori copertura. Una risorsa rilevata non dimostra uso o autorizzazione.|Missing paths may be out of scope. Detection does not prove use or authorization.|Las rutas ausentes podrían quedar fuera del alcance. La detección no demuestra uso ni autorización.|Les chemins absents peuvent être hors périmètre. La détection ne prouve ni usage ni autorisation.|Fehlende Pfade können außerhalb des Prüfbereichs liegen. Erkennung belegt weder Nutzung noch Berechtigung.|Os caminhos ausentes podem estar fora do âmbito. A deteção não prova uso nem autorização.
Confermare identità del progetto, team, famiglia di task, periodo, versione, owner e rischio.|Confirm project identity, team, task family, period, version, owner and risk.|Confirma proyecto, equipo, familia de tareas, período, versión, responsable y riesgo.|Confirmez projet, équipe, famille de tâches, période, version, responsable et risque.|Projektidentität, Team, Aufgabenfamilie, Zeitraum, Version, Verantwortung und Risiko bestätigen.|Confirme projeto, equipa, família de tarefas, período, versão, responsável e risco.
Verificare modello e provider, permessi effettivi, autonomia, controlli umani e impatto sul lavoro.|Check model and provider, effective permissions, autonomy, human oversight and impact on work.|Revisa modelo y proveedor, permisos efectivos, autonomía, supervisión humana e impacto laboral.|Vérifiez modèle et fournisseur, droits effectifs, autonomie, supervision humaine et impact sur le travail.|Modell und Anbieter, wirksame Berechtigungen, Autonomie, menschliche Aufsicht und Auswirkungen auf die Arbeit prüfen.|Verifique modelo e fornecedor, permissões efetivas, autonomia, supervisão humana e impacto no trabalho.
Importa le ispezioni con contesto organizzativo e i benchmark JSON. I dati restano nella scheda fino al ricaricamento.|Import inspections with organizational context and JSON benchmarks. Data stays in this tab until you reload it.|Importa inspecciones con contexto organizativo y benchmarks JSON. Los datos se mantienen en esta pestaña hasta recargarla.|Importez les inspections avec contexte organisationnel et les benchmarks JSON. Les données restent dans cet onglet jusqu’au rechargement.|Prüfungen mit Organisationskontext und JSON-Benchmarks importieren. Daten bleiben bis zum Neuladen in diesem Tab.|Importe inspeções com contexto organizacional e benchmarks JSON. Os dados ficam neste separador até o recarregar.
Aggiungi dati|Add data|Añadir datos|Ajouter des données|Daten hinzufügen|Adicionar dados
Azzera|Reset|Restablecer|Réinitialiser|Zurücksetzen|Repor
Importazione rifiutata ·|Import rejected ·|Importación rechazada ·|Import refusé ·|Import abgelehnt ·|Importação rejeitada ·
Esporta una ispezione dalla scheda AI-SEF dopo aver caricato il contesto del team.|Upload team context in the AI-SEF tab, then export an inspection.|Carga el contexto del equipo en AI-SEF y exporta una inspección.|Importez le contexte de l’équipe dans AI-SEF puis exportez une inspection.|Im Tab AI-SEF den Teamkontext laden und anschließend eine Prüfung exportieren.|Carregue o contexto da equipa em AI-SEF e exporte uma inspeção.
· Scaduta|· Overdue|· Vencida|· En retard|· Überfällig|· Em atraso
Il successo indica un comando di accettazione concluso con codice zero. Le prove locali sono separate dalle sessioni con eventi nativi. La variazione è in punti percentuali rispetto alla prima serie dello stesso protocollo.|Success means the acceptance command exited with code zero. Local checks and sessions with native events are separate. Change is measured in percentage points from the first series using the same protocol.|El éxito indica que el comando de aceptación terminó con código cero. Las pruebas locales se separan de las sesiones con eventos nativos. La variación se mide en puntos porcentuales respecto a la primera serie del mismo protocolo.|Le succès indique un code de sortie nul pour la commande d’acceptation. Les tests locaux sont séparés des sessions avec événements natifs. L’écart est en points de pourcentage par rapport à la première série du même protocole.|Erfolg bedeutet Exitcode null beim Abnahmebefehl. Lokale Tests und Sitzungen mit nativen Ereignissen werden getrennt. Die Änderung in Prozentpunkten bezieht sich auf die erste Serie desselben Protokolls.|O sucesso indica que o comando de aceitação terminou com código zero. Os testes locais são separados das sessões com eventos nativos. A variação em pontos percentuais refere-se à primeira série do mesmo protocolo.
Importa i risultati prodotti da|Import results from|Importa los resultados de|Importez les résultats de|Ergebnisse importieren aus|Importe resultados de
Sessioni osservate|Observed sessions|Sesiones observadas|Sessions observées|Beobachtete Sitzungen|Sessões observadas
Verifiche locali|Local checks|Comprobaciones locales|Vérifications locales|Lokale Prüfungen|Verificações locais
· comando|· command|· comando|· commande|· Befehl|· comando
Tempi e consumi sono medie dei dati disponibili. Costi, token e tempo di revisione sono dichiarati. Le differenze osservate non dimostrano causalità.|Time and usage are averages of available data. Costs, tokens and review time are self-reported. Observed differences do not establish causality.|El tiempo y el consumo son medias de los datos disponibles. Costes, tokens y tiempo de revisión son declarados. Las diferencias no demuestran causalidad.|Les durées et consommations sont des moyennes des données disponibles. Coûts, jetons et durée de revue sont déclarés. Les écarts ne prouvent pas de causalité.|Zeit und Verbrauch sind Mittelwerte der verfügbaren Daten. Kosten, Tokens und Prüfzeit sind Eigenangaben. Unterschiede belegen keine Kausalität.|Tempo e consumo são médias dos dados disponíveis. Custos, tokens e tempo de revisão são declarados. As diferenças não provam causalidade.
Istanze|Instances|Instancias|Instances|Instanzen|Instâncias
Con modifiche da valutare|With changes to review|Con cambios por evaluar|Avec modifications à examiner|Mit zu prüfenden Änderungen|Com alterações a avaliar
Review scadute|Overdue reviews|Revisiones vencidas|Revues en retard|Überfällige Prüfungen|Revisões em atraso
Prove|Runs|Pruebas|Essais|Testläufe|Testes
Team e setup|Team and setup|Equipo y configuración|Équipe et configuration|Team und Setup|Equipa e configuração
Team|Team|Equipo|Équipe|Team|Equipa
Attività|Task|Tarea|Tâche|Aufgabe|Tarefa
Rischio|Risk|Riesgo|Risque|Risiko|Risco
Dimensioni variate o candidate|Changed or candidate dimensions|Dimensiones modificadas o candidatas|Dimensions modifiées ou candidates|Geänderte oder mögliche Dimensionen|Dimensões alteradas ou candidatas
Ignote|Unknown|Desconocidas|Inconnues|Unbekannt|Desconhecidas
Altre differenze|Other differences|Otras diferencias|Autres différences|Weitere Unterschiede|Outras diferenças
Regole da verificare|Rules to check|Reglas por comprobar|Règles à vérifier|Zu prüfende Regeln|Regras a verificar
Prossima review|Next review|Próxima revisión|Prochaine revue|Nächste Prüfung|Próxima revisão
Superate|Passed|Superadas|Réussies|Bestanden|Aprovadas
Variazione|Change|Variación|Variation|Änderung|Variação
Sessione|Session|Sesión|Session|Sitzung|Sessão
Verifica|Check|Verificación|Vérification|Prüfung|Verificação
Revisione|Review|Revisión|Revue|Überprüfung|Revisão
Costo|Cost|Coste|Coût|Kosten|Custo
Token|Tokens|Tokens|Jetons|Tokens|Tokens
Manca il contesto corrente|Current context missing|Falta el contexto actual|Contexte actuel manquant|Aktueller Kontext fehlt|Falta o contexto atual
Servono setup_id, team, task_family e version validi.|Valid setup_id, team, task_family and version required.|Se requieren setup_id, team, task_family y version válidos.|Renseignez setup_id, team, task_family et version.|Gültige Werte für setup_id, team, task_family und version erforderlich.|Indique setup_id, team, task_family e version válidos.
Livello di rischio atteso da 1 a 3.|Expected risk level from 1 to 3.|Se espera un riesgo de 1 a 3.|Risque attendu de 1 à 3.|Risikostufe von 1 bis 3 erwartet.|Risco esperado de 1 a 3.
Campo non valido|Invalid field|Campo no válido|Champ non valide|Ungültiges Feld|Campo inválido
Data review non valida|Invalid review date|Fecha de revisión no válida|Date de revue incorrecte|Ungültiges Prüfdatum|Data de revisão inválida
Il confronto richiede due report dello stesso setup e team.|Compare two reports from the same setup and team.|Compara dos informes del mismo equipo y configuración.|Comparez deux rapports de la même configuration et équipe.|Zwei Berichte desselben Setups und Teams vergleichen.|Compare dois relatórios da mesma configuração e equipa.
Versione documento non supportata|Unsupported document version|Versión no compatible|Version non prise en charge|Nicht unterstützte Dokumentversion|Versão incompatível
Ispezione non valida|Invalid inspection|Inspección no válida|Inspection non valide|Ungültige Prüfung|Inspeção inválida
Ispezioni discordanti per la stessa data|Conflicting inspections for the same date|Inspecciones contradictorias en la misma fecha|Inspections contradictoires à la même date|Widersprüchliche Prüfungen am selben Datum|Inspeções divergentes na mesma data
Benchmark non valido|Invalid benchmark|Benchmark no válido|Benchmark non valide|Ungültiger Benchmark|Benchmark inválido
ID benchmark duplicato|Duplicate benchmark ID|ID de benchmark duplicado|ID de benchmark en double|Doppelte Benchmark-ID|ID de benchmark duplicado
Run già misurata|Run already measured|Ejecución ya medida|Exécution déjà mesurée|Lauf bereits gemessen|Execução já medida
Seleziona ispezioni AI-SEF o benchmark.|Select AI-SEF inspections or benchmarks.|Selecciona inspecciones AI-SEF o benchmarks.|Sélectionnez des inspections AI-SEF ou des benchmarks.|AI-SEF-Prüfungen oder Benchmarks auswählen.|Selecione inspeções AI-SEF ou benchmarks.
Workspace, radici, esclusioni, livello o percorso del task diversi.|Workspace, roots, exclusions, level or task path differ.|Difieren el espacio de trabajo, raíces, exclusiones, nivel o ruta de tarea.|Espace de travail, racines, exclusions, niveau ou chemin de tâche différents.|Arbeitsbereich, Stammordner, Ausschlüsse, Ebene oder Aufgabenpfad weichen ab.|Área de trabalho, raízes, exclusões, nível ou caminho da tarefa diferentes.
La versione precedente è più recente del report attivo.|The previous version is newer than the active report.|La versión anterior es más reciente que el informe activo.|La version précédente est plus récente que le rapport actif.|Die Vorversion ist neuer als der aktive Bericht.|A versão anterior é mais recente que o relatório ativo.
Policy non valida|Invalid policy|Política no válida|Politique non valide|Ungültige Richtlinie|Política inválida
Elenco percorsi non valido|Invalid path list|Lista de rutas no válida|Liste de chemins incorrecte|Ungültige Pfadliste|Lista de caminhos inválida
Setup ID non valido|Invalid setup ID|ID de configuración no válido|ID de configuration incorrect|Ungültige Setup-ID|ID de configuração inválido
`
    .trim()
    .split("\n")
    .map((row) => {
      const [key, ...values] = row.split("|");
      return [key, values];
    }),
);
