import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { describe, expect, it, vi } from "vitest";

import CircuitContext from "../contexts/circuitContext";
import CircuitContextProvider from "../contexts/circuitContext/provider";
import SimulationContextProvider from "../contexts/simulationContext/provider";

import { createDemoCircuitProject, createEmptyCircuitProject } from "../utils/circuitLayout";
import { getCircuitDeletionBlockReason } from "../utils/circuitManagement";
import { clearSidecarBaseUrl, saveSidecarBaseUrl } from "../utils/sidecarStorage";

import AppHeader from "../components/app/appHeader";
import ConfirmDialog from "../components/app/confirmDialog";
import HelpDialog from "../components/app/helpDialog";
import MainMenu from "../components/app/mainMenu";
import PrivacyDialog from "../components/app/privacyDialog";
import ComponentPalette from "../components/componentPalette";
import PropertyDialog from "../components/propertyDialog";

const TestConsumer: React.FC<{
  onContext: (context: React.ContextType<typeof CircuitContext>) => void;
}> = ({ onContext }) => {
  const context = React.useContext(CircuitContext);
  onContext(context);
  return null;
};

const noop = () => undefined;

describe("T-040: Hauptmenü, Schaltplanverwaltung & Hilfe-Dialog", () => {
  it("rendert MainMenu nicht im geschlossenen Zustand", () => {
    const html = renderToStaticMarkup(
      <MainMenu
        isOpen={false}
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={false}
        canRedo={false}
        hasSelection={false}
        hasSymbolSelection={false}
        canDeleteCurrentCircuit={false}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );

    expect(html).not.toContain("data-component=\"MainMenu\"");
    expect(html).not.toContain("Datei / Projekt");
  });

  it("rendert alle 5 Menükategorien und ausgegraute Platzhalter im geöffneten MainMenu", () => {
    const html = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={true}
        canRedo={false}
        hasSelection={true}
        hasSymbolSelection={true}
        canDeleteCurrentCircuit={true}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );

    expect(html).toContain("data-component=\"MainMenu\"");
    expect(html).toContain("Datei / Projekt");
    expect(html).toContain("Bearbeiten");
    expect(html).toContain("Schaltung");
    expect(html).toContain("Ansicht / Werkzeuge");
    expect(html).toContain("Hilfe");

    // Datei-Untermenü initial sichtbar inkl. Platzhalter für T-041 / T-050
    expect(html).toContain("Neues Projekt (leer)");
    expect(html).toContain("Demo-Projekt laden");
    expect(html).toContain("Öffnen / Importieren...");
    expect(html).toContain("Speichern");
    expect(html).toContain("Strg+S");
    expect(html).toContain("Als Bild exportieren...");
    expect(html).toContain("Exportiert die aktuelle Schaltung als PNG (1:1) oder SVG");
    expect(html).toContain("Projekt-Einstellungen...");
    expect(html).toContain("Projektname, Beschreibung und Ziel-Taktfrequenz (Hz) bearbeiten");

    const toolsHtml = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        initialCategory="view"
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={false}
        canRedo={false}
        hasSelection={false}
        hasSymbolSelection={false}
        canDeleteCurrentCircuit={false}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );

    expect(toolsHtml).toContain("CleanUp-Visualisierung");
    expect(toolsHtml).toContain("Leitungszustände anzeigen");
    expect(toolsHtml.indexOf("Leitungszustände anzeigen")).toBeGreaterThan(
      toolsHtml.indexOf("CleanUp-Visualisierung"),
    );
    expect(toolsHtml.indexOf("Suchen...")).toBeGreaterThan(
      toolsHtml.indexOf("Leitungszustände anzeigen"),
    );
    expect(toolsHtml).toContain("Suchen...");
    expect(toolsHtml).toContain("Einstellungen / Optionen...");
    expect(toolsHtml).toContain("Startverhalten, Standard-Taktfrequenz und Projektverzeichnisse konfigurieren");

    const helpHtml = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        initialCategory="help"
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={false}
        canRedo={false}
        hasSelection={false}
        hasSymbolSelection={false}
        canDeleteCurrentCircuit={false}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenPrivacy={noop}
        onOpenHelp={noop}
        onOpenByoSidecar={noop}
        onOpenSidecarDownload={noop}
      />,
    );

    const privacyIndex = helpHtml.indexOf("Datenschutz (GDPR)...");
    const shortcutsIndex = helpHtml.indexOf("Tastaturkürzel &amp; Über Logic Circuit Web...");
    const separatorIndex = helpHtml.indexOf("role=\"separator\"");
    const byoSidecarIndex = helpHtml.indexOf("BYO SideCar...");
    const downloadSidecarIndex = helpHtml.indexOf("Download SideCar...");
    expect(privacyIndex).toBeGreaterThan(-1);
    expect(shortcutsIndex).toBeGreaterThan(privacyIndex);
    expect(separatorIndex).toBeGreaterThan(shortcutsIndex);
    expect(byoSidecarIndex).toBeGreaterThan(separatorIndex);
    expect(downloadSidecarIndex).toBeGreaterThan(byoSidecarIndex);
  });

  it("deaktiviert destruktive Datei-Aktionen während aktiver Simulation, lässt Speichern jedoch aktiv", () => {
    const html = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        isSimulating={true}
        isPaused={false}
        isRunning={true}
        canUndo={true}
        canRedo={true}
        hasSelection={true}
        hasSymbolSelection={true}
        canDeleteCurrentCircuit={true}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );

    expect(html).toContain("Während aktiver Simulation nicht verfügbar");
    expect(html).toContain("Speichert das aktuelle Projekt im nativen Web-Format (.lcweb)");
    expect(html).toContain("Für Desktop exportieren (.CircuitProject)...");
  });

  it("rendert AppHeader mit zugänglichem Hamburger-Button und ComponentPalette mit Schaltungs-Buttons", () => {
    const demo = createDemoCircuitProject();

    const headerHtml = renderToStaticMarkup(
      <CircuitContextProvider initialProject={demo}>
        <SimulationContextProvider>
          <AppHeader />
        </SimulationContextProvider>
      </CircuitContextProvider>,
    );
    expect(headerHtml).toContain("aria-haspopup=\"menu\"");
    expect(headerHtml).toContain("aria-expanded=\"false\"");

    const paletteHtml = renderToStaticMarkup(
      <CircuitContextProvider initialProject={demo}>
        <SimulationContextProvider>
          <ComponentPalette />
        </SimulationContextProvider>
      </CircuitContextProvider>,
    );
    expect(paletteHtml).toContain("new-circuit-button");
    expect(paletteHtml).toContain("+ Schaltung");
    expect(paletteHtml).toContain("delete-circuit-button");
  });

  it("unterstützt PropertyDialog im direkten Erstellungsmodus für neue Schaltungen", () => {
    const onCreate = vi.fn();

    const html = renderToStaticMarkup(
      <PropertyDialog
        isOpen={true}
        isCreatingCircuit={true}
        onCreateCircuit={onCreate}
        onClose={noop}
      />,
    );

    expect(html).toContain("Neue Schaltung anlegen");
    expect(html).toContain("value=\"Neue Schaltung\"");
    expect(html).toContain("Erstellen");
    expect(html).not.toContain(">Speichern<");
  });

  it("rendert HelpDialog mit Editor- & Simulations-Kürzeln und C#-Desktop-Hinweis", () => {
    const html = renderToStaticMarkup(
      <HelpDialog isOpen={true} onClose={noop} />,
    );

    expect(html).toContain("data-component=\"HelpDialog\"");
    expect(html).toContain("Hilfe &amp; Tastaturkürzel");
    expect(html).toContain("F2 / Doppelklick");
    expect(html).toContain("Strg + Z");
    expect(html).toContain("F5");
    expect(html).toContain("Shift + F5");
    expect(html).toContain("F10");
    expect(html).toContain("Über Logic Circuit Web");
    expect(html).toContain("https://www.logiccircuit.org/");
    expect(html).toContain("https://github.com/eugenelepekhin/LogicCircuit");
    expect(html).toContain("LogicCircuit");
    expect(html).toContain(".CircuitProject");
  });

  it("rendert PrivacyDialog mit konfigurierbaren Betreiberangaben und neutralem Fallback", () => {
    const configuredHtml = renderToStaticMarkup(
      <PrivacyDialog
        isOpen={true}
        initialConfig={{
          responsibleName: "Max Mustermann",
          responsibleAddress: "Musterstraße 1, 12345 Musterstadt",
          contactEmail: "privacy@example.com",
          hostingLocation: "Deutschland, Frankfurt",
        }}
        onClose={noop}
      />,
    );

    expect(configuredHtml).toContain("data-component=\"PrivacyDialog\"");
    expect(configuredHtml).toContain("Datenschutz (DSGVO / GDPR)");
    expect(configuredHtml).toContain("Max Mustermann");
    expect(configuredHtml).toContain("Musterstraße 1, 12345 Musterstadt");
    expect(configuredHtml).toContain("mailto:privacy@example.com");
    expect(configuredHtml).toContain("Deutschland, Frankfurt");
    expect(configuredHtml).not.toContain("SideCar-Standort:");
    expect(configuredHtml).not.toContain("privacy-sidecar-hosting-section");

    const fallbackHtml = renderToStaticMarkup(
      <PrivacyDialog isOpen={true} onClose={noop} />,
    );
    expect(fallbackHtml).not.toContain("PRIVACY_RESPONSIBLE_NAME");
    expect(fallbackHtml).toContain("keine gesonderten Betreiberangaben");
    expect(fallbackHtml).toContain("Keine Cookies &amp; kein Tracking");
    expect(fallbackHtml).not.toContain("SideCar-Standort:");
    expect(fallbackHtml).not.toContain("privacy-sidecar-hosting-section");

    const prevDisableMcp = process.env.DISABLE_MCP;
    process.env.DISABLE_MCP = "true";
    try {
      const staticPagesHtml = renderToStaticMarkup(
        <PrivacyDialog isOpen={true} onClose={noop} />,
      );
      expect(staticPagesHtml).not.toContain("PRIVACY_RESPONSIBLE_NAME");
      expect(staticPagesHtml).not.toContain("Remote-MCP (Opt-in)");
      expect(staticPagesHtml).toContain("Statische Bereitstellung");
    } finally {
      if (prevDisableMcp === undefined) {
        delete process.env.DISABLE_MCP;
      } else {
        process.env.DISABLE_MCP = prevDisableMcp;
      }
    }
  });

  it("zeigt im PrivacyDialog bei konfigurierter SideCar-URL den SideCar-Standort getrennt vom Hosting-Standort", () => {
    const originalWindow = (globalThis as { window?: Window & typeof globalThis }).window;
    const originalCustomOnly = process.env.SIDECAR_CUSTOM_ONLY;
    const store = new Map<string, string>();

    (globalThis as { window?: Window & typeof globalThis }).window = {
      location: {
        protocol: "https:",
        host: "afe-gmdg.github.io",
        origin: "https://afe-gmdg.github.io",
      },
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => { store.set(key, value); },
        removeItem: (key: string) => { store.delete(key); },
      },
    } as unknown as Window & typeof globalThis;

    process.env.SIDECAR_CUSTOM_ONLY = "true";

    try {
      saveSidecarBaseUrl("http://localhost:3001");

      const withLocationHtml = renderToStaticMarkup(
        <PrivacyDialog
          isOpen={true}
          initialConfig={{
            responsibleName: "Andreas Friedel",
            hostingLocation: "GitHub Pages (USA / CDN)",
          }}
          initialSidecarHostingLocation="Deutschland, Frankfurt"
          onClose={noop}
        />,
      );

      expect(withLocationHtml).toContain("Hosting-Standort:");
      expect(withLocationHtml).toContain("GitHub Pages (USA / CDN)");
      expect(withLocationHtml).toContain("data-testid=\"privacy-sidecar-hosting-section\"");
      expect(withLocationHtml).toContain("SideCar-Standort:");
      expect(withLocationHtml).toContain("Deutschland, Frankfurt");

      const withDefaultSidecarHtml = renderToStaticMarkup(
        <PrivacyDialog
          isOpen={true}
          initialConfig={{
            hostingLocation: "GitHub Pages (USA / CDN)",
          }}
          onClose={noop}
        />,
      );

      expect(withDefaultSidecarHtml).toContain("GitHub Pages (USA / CDN)");
      expect(withDefaultSidecarHtml).toContain("SideCar-Standort:");
      expect(withDefaultSidecarHtml).toContain("Bereitstellung gemäß Konfiguration des verbundenen SideCar-Servers.");

      clearSidecarBaseUrl();

      const withoutSidecarHtml = renderToStaticMarkup(
        <PrivacyDialog
          isOpen={true}
          initialConfig={{
            hostingLocation: "GitHub Pages (USA / CDN)",
          }}
          onClose={noop}
        />,
      );

      expect(withoutSidecarHtml).toContain("GitHub Pages (USA / CDN)");
      expect(withoutSidecarHtml).not.toContain("SideCar-Standort:");
      expect(withoutSidecarHtml).not.toContain("privacy-sidecar-hosting-section");
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as { window?: Window & typeof globalThis }).window;
      } else {
        (globalThis as { window?: Window & typeof globalThis }).window = originalWindow;
      }
      if (originalCustomOnly === undefined) {
        delete process.env.SIDECAR_CUSTOM_ONLY;
      } else {
        process.env.SIDECAR_CUSTOM_ONLY = originalCustomOnly;
      }
    }
  });

  it("rendert ConfirmDialog für destruktive Bestätigungen", () => {
    const html = renderToStaticMarkup(
      <ConfirmDialog
        isOpen={true}
        title="Schaltung löschen"
        message="Möchten Sie die Schaltung wirklich löschen?"
        confirmLabel="Löschen"
        isDanger={true}
        onConfirm={noop}
        onCancel={noop}
      />,
    );

    expect(html).toContain("data-component=\"ConfirmDialog\"");
    expect(html).toContain("role=\"alertdialog\"");
    expect(html).toContain("Schaltung löschen");
    expect(html).toContain("btn btn-danger");

    const warningHtml = renderToStaticMarkup(
      <ConfirmDialog
        isOpen={true}
        title="Eingeschränkte Desktop-Kompatibilität"
        message="Hinweis zur Kompatibilität:"
        details={[
          "Subschaltung „DisplayBlock“ nutzt Margin Horizontal",
          "Synthesizer existiert nicht im Desktop",
        ]}
        confirmLabel="Trotzdem exportieren"
        onConfirm={noop}
        onCancel={noop}
      />,
    );

    expect(warningHtml).toContain("data-testid=\"confirm-dialog-details\"");
    expect(warningHtml).toContain("Subschaltung „DisplayBlock“ nutzt Margin Horizontal");
    expect(warningHtml).toContain("Synthesizer existiert nicht im Desktop");
    expect(warningHtml).toContain("Trotzdem exportieren");
  });

  it("prüft Löschschutz für letzte Schaltung und referenzierte Subschaltungen sowie Erstellen & Löschen neuer Schaltungen", () => {
    const empty = createEmptyCircuitProject("Solo", "Haupt-Schaltung");
    expect(
      getCircuitDeletionBlockReason(empty, empty.logicalCircuits[0].logicalCircuitId),
    ).toBe("Mindestens eine Schaltung muss im Projekt verbleiben");

    const demo = createDemoCircuitProject();

    let capturedContext!: React.ContextType<typeof CircuitContext>;
    renderToStaticMarkup(
      <CircuitContextProvider initialProject={demo}>
        <TestConsumer onContext={(ctx) => { capturedContext = ctx; }} />
      </CircuitContextProvider>,
    );

    // Subschaltung "sub-power" in "Haupt-Schaltung" instanziieren, um den Löschschutz zu testen
    React.act(() => {
      capturedContext.addSymbol(
        { type: "subCircuit", subCircuitId: "sub-power", name: "Power" },
        { x: 20, y: 20 },
      );
    });
    const powerReason = getCircuitDeletionBlockReason(capturedContext.project, "sub-power");
    expect(powerReason).toContain("wird noch in");

    let createdId = "";
    React.act(() => {
      const created = capturedContext.createCircuits([
        { name: "Test ALU", category: "Arithmetik", note: "Neu erstellt" },
      ]);
      createdId = created[0].logicalCircuitId;
      capturedContext.setCurrentCircuitId(createdId);
    });

    expect(capturedContext.currentCircuitId).toBe(createdId);
    expect(capturedContext.currentCircuit.name).toBe("Test ALU");
    expect(capturedContext.currentCircuit.category).toBe("Arithmetik");
    expect(getCircuitDeletionBlockReason(capturedContext.project, createdId)).toBeNull();

    React.act(() => {
      capturedContext.deleteCircuits([createdId]);
    });

    expect(
      capturedContext.project.logicalCircuits.some((lc) => lc.logicalCircuitId === createdId),
    ).toBe(false);
  });

  it("zeigt Kollaborations-Einträge im Datei-Menü zustandsabhängig und blendet sie bei isCollabDisabled aus", () => {
    const idleHtml = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        initialCategory="file"
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={false}
        canRedo={false}
        hasSelection={false}
        hasSymbolSelection={false}
        canDeleteCurrentCircuit={false}
        isCollabDisabled={false}
        isCollabInSession={false}
        onStartCollabSession={noop}
        onJoinCollabSession={noop}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );
    expect(idleHtml).toContain("Kollaborations-Session starten...");
    expect(idleHtml).toContain("Per Einladungslink beitreten...");

    const hostActiveHtml = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        initialCategory="file"
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={false}
        canRedo={false}
        hasSelection={false}
        hasSymbolSelection={false}
        canDeleteCurrentCircuit={false}
        isCollabDisabled={false}
        isCollabInSession={true}
        isCollabHost={true}
        isCollabParticipantsPanelOpen={true}
        onToggleCollabParticipantsPanel={noop}
        onEndOrLeaveCollabSession={noop}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );
    expect(hostActiveHtml).toContain("Teilnehmer-Panel anzeigen");
    expect(hostActiveHtml).toContain("Kollaborations-Session beenden");

    const peerActiveHtml = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        initialCategory="file"
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={false}
        canRedo={false}
        hasSelection={false}
        hasSymbolSelection={false}
        canDeleteCurrentCircuit={false}
        isCollabDisabled={false}
        isCollabInSession={true}
        isCollabHost={false}
        onToggleCollabParticipantsPanel={noop}
        onEndOrLeaveCollabSession={noop}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );
    expect(peerActiveHtml).toContain("Kollaborations-Session verlassen");

    const disabledHtml = renderToStaticMarkup(
      <MainMenu
        isOpen={true}
        initialCategory="file"
        isSimulating={false}
        isPaused={false}
        isRunning={false}
        canUndo={false}
        canRedo={false}
        hasSelection={false}
        hasSymbolSelection={false}
        canDeleteCurrentCircuit={false}
        isCollabDisabled={true}
        onClose={noop}
        onNewProject={noop}
        onLoadDemo={noop}
        onImportProject={noop}
        onSaveProject={noop}
        onSaveProjectAs={noop}
        onExportImage={noop}
        onOpenProjectSettings={noop}
        onUndo={noop}
        onRedo={noop}
        onDeleteSelected={noop}
        onRotateRight={noop}
        onRotateLeft={noop}
        onEditCurrentCircuit={noop}
        onCreateCircuit={noop}
        onDeleteCurrentCircuit={noop}
        onToggleSimulation={noop}
        onStepSimulation={noop}
        onStopSimulation={noop}
        onOpenOptions={noop}
        onOpenHelp={noop}
      />,
    );
    expect(disabledHtml).not.toContain("Kollaborations-Session starten...");
    expect(disabledHtml).not.toContain("Kollaborations-Session beenden");
  });
});
