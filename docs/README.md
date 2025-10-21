# FitVitalHub Diagrams

This folder contains the project diagrams in PlantUML and Draw.io formats.

Files:
- class-diagram.puml — main PlantUML diagram with two pages:
  1) Entities and their relationships (domain model)
  2) Controllers, Services, and Repositories (layered dependencies)
- fitvitalhub-class-diagram.drawio — Draw.io (diagrams.net) diagram with two tabs:
  - Entities (domain model)
  - Layers (Controllers → Services → Repositories)

How to render PlantUML (options):

1) IntelliJ IDEA (recommended)
- Install the PlantUML Integration plugin
- Open docs/class-diagram.puml
- Use the integrated preview to render/export PNG/SVG

2) VS Code
- Install the “PlantUML” extension (jebbs)
- Open docs/class-diagram.puml and use the preview (Alt+D)

3) Command line (requires Java and PlantUML jar)
- Download plantuml.jar from https://plantuml.com/download
- Then run in Windows cmd:

```
cd "C:\Users\User\Documents\Campus Load\Y2S1\SE\Project\fitvitalhub\docs"
java -jar plantuml.jar class-diagram.puml
```

This will generate class-diagram.png (and page-2 as class-diagram-2.png) in the same folder.

How to open the Draw.io diagram:
- Go to https://app.diagrams.net or open the desktop diagrams.net app
- File → Open From → Device, then select:
  - docs/fitvitalhub-class-diagram.drawio
- Switch between the “Entities” and “Layers” tabs at the bottom to view each page
- You can edit and export to PNG/SVG/PDF from File → Export As

Notes
- Page 1 (Entities) focuses on JPA entities, IDs, and relationships; dashed associations indicate ID-only links rather than JPA relations.
- Page 2 (Layers) shows actual dependencies found in code for Appointment/User flows, plus conventional mappings for similarly named components.
- If you need additional diagrams (sequence diagrams, ERD, or per-feature slices), feel free to ask.
