export const atlasMessages = Object.fromEntries(
  `
Istruzioni|Instructions|Instrucciones|Instructions|Anweisungen|Instruções
Regole operative|Operating rules|Reglas operativas|Règles de fonctionnement|Arbeitsregeln|Regras operacionais
Impostazioni dei client|Client settings|Ajustes de clientes|Paramètres des clients|Client-Einstellungen|Definições dos clientes
Capacità specializzate|Specialized capabilities|Capacidades especializadas|Capacités spécialisées|Spezialisierte Fähigkeiten|Capacidades especializadas
Fonti e raccolte|Sources and collections|Fuentes y colecciones|Sources et collections|Quellen und Sammlungen|Fontes e coleções
Istruzione primaria|Primary instruction|Instrucción principal|Instruction principale|Hauptanweisung|Instrução principal
Modello o provider|Model or provider|Modelo o proveedor|Modèle ou fournisseur|Modell oder Anbieter|Modelo ou fornecedor
Agente|Agent|Agente|Agent|Agent|Agente
Fonte di conoscenza|Knowledge source|Fuente de conocimiento|Source de connaissances|Wissensquelle|Fonte de conhecimento
Permessi|Permissions|Permisos|Autorisations|Berechtigungen|Permissões
Autonomia|Autonomy|Autonomía|Autonomie|Autonomie|Autonomia
Controllo umano|Human oversight|Supervisión humana|Contrôle humain|Menschliche Aufsicht|Supervisão humana
Famiglia di task|Task family|Familia de tareas|Famille de tâches|Aufgabenfamilie|Família de tarefas
Livello di rischio|Risk level|Nivel de riesgo|Niveau de risque|Risikostufe|Nível de risco
Review caricata|Review loaded|Revisión cargada|Revue chargée|Prüfung geladen|Revisão carregada
decisioni|decisions|decisiones|décisions|Entscheidungen|decisões
percorsi da verificare|paths to check|rutas por verificar|chemins à vérifier|Pfade zu prüfen|caminhos a verificar
Setup e risultati per team|Setups and results by team|Configuraciones y resultados por equipo|Configurations et résultats par équipe|Setups und Ergebnisse nach Team|Configurações e resultados por equipa
Esporta riepilogo|Export summary|Exportar resumen|Exporter la synthèse|Übersicht exportieren|Exportar resumo
Ultima ispezione per istanza|Latest inspection per instance|Última inspección por instancia|Dernière inspection par instance|Letzte Prüfung je Instanz|Última inspeção por instância
Organizzazione|Organization|Organización|Organisation|Organisation|Organização
Benchmark di efficacia|Effectiveness benchmarks|Pruebas de eficacia|Mesures d’efficacité|Wirksamkeitsmessung|Testes de eficácia
Ecosistema|Ecosystem|Ecosistema|Écosystème|Ökosystem|Ecossistema
Architettura|Architecture|Arquitectura|Architecture|Architektur|Arquitetura
Dipendenze|Dependencies|Dependencias|Dépendances|Abhängigkeiten|Dependências
Governance|Governance|Gobernanza|Gouvernance|Governance|Governação
Cronologia|History|Historial|Historique|Verlauf|Histórico
Schermo intero|Full screen|Pantalla completa|Plein écran|Vollbild|Ecrã inteiro
Esci da schermo intero|Exit full screen|Salir de pantalla completa|Quitter le plein écran|Vollbild verlassen|Sair do ecrã inteiro
Mostra filtri|Show filters|Mostrar filtros|Afficher les filtres|Filter anzeigen|Mostrar filtros
Nascondi filtri|Hide filters|Ocultar filtros|Masquer les filtres|Filter ausblenden|Ocultar filtros
Presentazione|Present|Presentación|Présentation|Präsentation|Apresentação
Esci|Exit|Salir|Quitter|Beenden|Sair
Minimappa|Minimap|Minimapa|Mini-carte|Minikarte|Minimapa
Esporta vista SVG|Export SVG view|Exportar vista SVG|Exporter la vue SVG|SVG-Ansicht exportieren|Exportar vista SVG
Perché è collegato?|Why is it connected?|¿Por qué está conectado?|Pourquoi ce lien ?|Warum verbunden?|Porquê esta ligação?
Aggiunto|Added|Añadido|Ajouté|Hinzugefügt|Adicionado
Rimosso|Removed|Eliminado|Supprimé|Entfernt|Removido
Modificato|Modified|Modificado|Modifié|Geändert|Alterado
Confermato|Confirmed|Confirmado|Confirmé|Bestätigt|Confirmado
Riferimento|Reference|Referencia|Référence|Referenz|Referência
Da valutare|Pending review|Por evaluar|À évaluer|Zu prüfen|A avaliar
Riesame rischio|Risk review|Revisión de riesgos|Revue des risques|Risikoprüfung|Revisão do risco
Violazione confermata|Confirmed violation|Infracción confirmada|Violation confirmée|Bestätigter Verstoß|Violação confirmada
Non verificato|Unverified|Sin verificar|Non vérifié|Ungeprüft|Não verificado
Nessuna decisione esplicita|No explicit decision|Sin decisión explícita|Aucune décision explicite|Keine ausdrückliche Entscheidung|Sem decisão explícita
differenze da|changes since|cambios desde|différences depuis|Änderungen seit|alterações desde
Rimuovi review|Remove review|Eliminar revisión|Retirer la revue|Prüfung entfernen|Remover revisão
Tema chiaro|Light theme|Tema claro|Thème clair|Helles Design|Tema claro
Tema scuro|Dark theme|Tema oscuro|Thème sombre|Dunkles Design|Tema escuro
Scorri cronologia|Browse history|Explorar historial|Parcourir l’historique|Verlauf durchsuchen|Explorar histórico
Possibili conflitti|Potential conflicts|Posibles conflictos|Conflits possibles|Mögliche Konflikte|Possíveis conflitos
Dipendenze nuove|New dependencies|Dependencias nuevas|Nouvelles dépendances|Neue Abhängigkeiten|Novas dependências
`
    .trim()
    .split("\n")
    .map((row) => {
      const [key, ...values] = row.split("|");
      return [key, values];
    }),
);
