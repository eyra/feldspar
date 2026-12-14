import { useEffect, useRef, useState } from "react";
import Assembly from "../framework/assembly";
import { HostBridge, LiveHostBridge, connectBridge } from "../framework/bridge";
import React from "react";
import {
  VisualizationProvider,
  useVisualization,
} from "../framework/visualization/react/context";
import { PageFactory } from "../framework/visualization/react/factories/base";
import { LogLevel } from "../framework/logging";
import TextBundle from "../framework/text_bundle";
import { Translator } from "../framework/translator";

export interface ScriptHostProps {
  workerUrl: string;
  locale?: string;
  className?: string;
  factories?: PageFactory[];
  logLevel?: LogLevel;
}

// One handshake per page: connectBridge never removes its message listener, so a second call
// (the effect running again) would leave two bridges on the one port.
let connection: Promise<HostBridge> | undefined;
const connect = (): Promise<HostBridge> => (connection ??= connectBridge());

const FeldsparContent: React.FC<ScriptHostProps> = ({
  workerUrl,
  locale = "en",
  className,
  factories = [],
  logLevel = "info",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [connectFailed, setConnectFailed] = useState(false);
  const { setState, state } = useVisualization();

  useEffect(() => {
    if (!containerRef.current) return;

    // This run owns its worker and assembly: under StrictMode the cleanup of the first run
    // must not stop what the second run started.
    const worker = new Worker(workerUrl);
    let assembly: Assembly | undefined;
    let cancelled = false;

    const run = (bridge: HostBridge, selectedLocale: string) => {
      assembly = new Assembly(worker, bridge, selectedLocale, factories, logLevel);
      assembly.visualizationEngine.start(
        containerRef.current!,
        selectedLocale,
        setState
      );
      assembly.processingEngine.start();
    };

    // connectBridge also announces the app (app-loaded) and reports its height (resize).
    connect().then(
      (bridge) => {
        if (cancelled) return;
        run(bridge, bridge instanceof LiveHostBridge && bridge.locale ? bridge.locale : locale);
      },
      (error) => {
        if (cancelled) return;
        console.error("Could not connect to the host:", error);
        setConnectFailed(true);
      }
    );

    return () => {
      cancelled = true;
      setTimeout(() => {
        assembly?.visualizationEngine.terminate();
        assembly?.processingEngine.terminate();
        worker.terminate();
      }, 0);
    };
  }, [workerUrl, locale, setState, factories, logLevel]);

  if (connectFailed) {
    return (
      <div role="alert" className={className}>
        {Translator.translate(connectError, locale)}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      {state.elements}
    </div>
  );
};

export const ScriptHostComponent: React.FC<ScriptHostProps> = (props) => (
  <VisualizationProvider>
    <FeldsparContent {...props} />
  </VisualizationProvider>
);

const connectError = new TextBundle()
  .add("en", "Could not connect to the application. Reload the page and try again.")
  .add("de", "Die Verbindung zur Anwendung konnte nicht hergestellt werden. Laden Sie die Seite neu und versuchen Sie es erneut.")
  .add("it", "Impossibile connettersi all'applicazione. Ricarica la pagina e riprova.")
  .add("es", "No se ha podido conectar con la aplicación. Recargue la página e inténtelo de nuevo.")
  .add("nl", "Er kon geen verbinding met de applicatie worden gemaakt. Laad de pagina opnieuw en probeer het nog eens.")
  .add("ro", "Nu s-a putut stabili conexiunea cu aplicația. Reîncărcați pagina și încercați din nou.")
  .add("lt", "Nepavyko prisijungti prie programos. Perkraukite puslapį ir bandykite dar kartą.");
