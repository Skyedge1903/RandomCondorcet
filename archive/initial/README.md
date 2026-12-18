# RandomCondorcet

Ouvrir index.html. Un clic sur un sommet ajoute deux bulletins du classement correspondant. Un clic au centre tire un candidat. Les points indiquent le sens des majorités et les nombres leurs marges.

Le contrat Solidity 0.8.24+ traite les six classements stricts de trois candidats avec un nombre impair de bulletins. Le simulateur illustre les trois classements cycliques. Un vainqueur de Condorcet gagne toujours. Dans un cycle, la loterie maximale pondère chaque sommet par la marge du duel opposé. Exemple pour [4,0,0,3,2,0] les poids A, B, C valent 5, 1, 3. Le ticket 5 donne B.

Compiler avec solc --bin RandomCondorcet.sol. Le tirage du navigateur est illustratif. Le contrat ne vérifie ni les bulletins ni la provenance du ticket. Anonymat cryptographique et aléa vérifiable restent à étudier. Aucun usage électoral réel.
