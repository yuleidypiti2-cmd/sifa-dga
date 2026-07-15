/*
# DGA Platform - Step 8: Knowledge base for the "Inspectora DGA" assistant

Tabla de documentos de referencia que alimentan al asistente (GuideAvatar).
Búsqueda de texto completo en español (tsvector + ts_rank), sin dependencias
externas de embeddings. Lectura pública (el chat la consulta sin sesión
administrativa); solo admin/instructor pueden agregar, editar o borrar
documentos desde el Panel de Administración.
*/

CREATE TABLE IF NOT EXISTS assistant_knowledge (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  search tsvector GENERATED ALWAYS AS (to_tsvector('spanish', title || ' ' || content)) STORED,
  created_by uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_assistant_knowledge_search ON assistant_knowledge USING GIN(search);

ALTER TABLE assistant_knowledge ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "assistant_knowledge_select" ON assistant_knowledge;
CREATE POLICY "assistant_knowledge_select" ON assistant_knowledge FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "assistant_knowledge_admin_insert" ON assistant_knowledge;
CREATE POLICY "assistant_knowledge_admin_insert" ON assistant_knowledge FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  );

DROP POLICY IF EXISTS "assistant_knowledge_admin_update" ON assistant_knowledge;
CREATE POLICY "assistant_knowledge_admin_update" ON assistant_knowledge FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  );

DROP POLICY IF EXISTS "assistant_knowledge_admin_delete" ON assistant_knowledge;
CREATE POLICY "assistant_knowledge_admin_delete" ON assistant_knowledge FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  );

CREATE OR REPLACE FUNCTION search_assistant_knowledge(query_text text, match_count int DEFAULT 3)
RETURNS TABLE(id uuid, title text, content text, rank real)
LANGUAGE sql STABLE
AS $$
  SELECT id, title, content, ts_rank(search, websearch_to_tsquery('spanish', query_text)) AS rank
  FROM assistant_knowledge
  WHERE search @@ websearch_to_tsquery('spanish', query_text)
  ORDER BY rank DESC
  LIMIT match_count;
$$;

GRANT EXECUTE ON FUNCTION search_assistant_knowledge(text, int) TO anon, authenticated;

/* ─── Seed: contenido de SIFA_Informacion_Desarrollada.md ───────────────────── */

INSERT INTO assistant_knowledge (title, content) VALUES
($$¿Qué es SIFA?$$, $$SIFA (Sistema Integral de Formación Aduanera) es una plataforma digital de formación en línea (e-learning) diseñada para capacitar al personal de la Dirección General de Aduanas y orientar a los contribuyentes que operan en el Puerto Multimodal Caucedo. Es una solución integrada a la infraestructura web institucional de la DGA, accesible de manera permanente y en dos idiomas (español e inglés), con la identidad visual y los colores institucionales de la entidad. A diferencia de un repositorio de manuales, SIFA funciona como un simulador de operaciones aduaneras: el usuario practica los procesos reales del puerto en un entorno controlado y seguro, donde puede equivocarse y aprender sin consecuencias sobre operaciones reales. El propósito central de SIFA es estandarizar y centralizar el conocimiento, para que todo colaborador reciba la misma formación de calidad.$$),

($$Perfiles de usuario en SIFA$$, $$SIFA opera con tres perfiles diferenciados, cada uno con su propio espacio y credenciales de acceso: Colaborador interno, que ingresa con código de empleado y contraseña institucional para realizar la inducción obligatoria, certificarse y acceder a capacitación continua por área; Contribuyente (importador/exportador), que ingresa con el RNC de la empresa y la cédula del representante (contraseña inicial modificable) para acceder a cursos de orientación sobre procedimientos, documentación y normativa; y Supervisor/Administrador, con credenciales institucionales de permisos ampliados para verificar el estado de habilitación del personal, gestionar contenidos y dar seguimiento a los avances.$$),

($$Inducción Parte A — Inducción general obligatoria$$, $$La inducción es obligatoria y debe completarse y aprobarse antes de que el nuevo empleado inicie funciones oficialmente. La Parte A cubre los fundamentos institucionales que todo colaborador debe conocer sin importar su área: 1) Bienvenida institucional (video: misión, visión y valores de la DGA), 2) Estructura organizacional (documento: organigrama del puerto y relación entre departamentos), 3) Normativa y reglamento interno (documento: código de conducta, horarios y políticas disciplinarias), 4) Uso de sistemas y plataformas (video: sistemas internos incluyendo SIGA, correo institucional y plataforma e-learning), 5) Cultura institucional y conducta profesional (video: código de vestimenta, ética pública y trato al contribuyente), 6) Seguridad y protocolos del puerto (documento: normas de seguridad física y zonas restringidas), 7) Recorrido virtual del puerto (simulación: ubicación interactiva de las áreas clave). Al finalizar, el colaborador debe aprobar una evaluación con un mínimo del 80%.$$),

($$Inducción Parte B — Módulo por área$$, $$Una vez aprobada la Parte A, el colaborador accede al módulo específico de su área, que combina contenido técnico, videos procedimentales y una simulación práctica con un caso real. Servicio al Contribuyente: glosario de terminología aduanera y procedimientos de consulta de estatus; simulación de atención a un agente aduanal molesto (desescalada y protocolos). Aforo: revisión documental (BL, factura, método de pago), acuerdos de libre comercio y verificación física de contenedores; simulación de revisar un expediente e identificar discrepancias físico-documentales. Aforo Técnico: verificación de valores y peso, auditoría de expedientes aforados; simulación de detección de inconsistencias en un expediente ya aforado. Despacho: permisos VUCE (salud pública, agricultura, DNCD), BL original, certificados e IGRA; checklist interactivo de aprobación completa de un despacho. Exportación: revisión documental de exportación y verificación física de mercancía de salida; caso completo de exportación con detección de discrepancia de valor. Zonas Francas: registro de sellos y contenedores, procedimientos de entrada y salida del régimen especial; flujo completo de zona franca con verificación de sello.$$),

($$Términos y sistemas clave de la inducción$$, $$SIGA (Sistema Integrado de Gestión Aduanera): plataforma informática de la DGA para el procesamiento y control de las operaciones aduaneras, con opciones como Declaraciones, Manifiestos, Aforo, Liquidación y Reportes/Consultas. Declaración de mercancías: documento mediante el cual el importador o exportador informa a la aduana los datos de la mercancía que ingresa o sale del país (descripción, clasificación arancelaria, valor, cantidad, origen y régimen aduanero); es la base para el aforo, la liquidación de tributos y el control aduanero. Liquidación: cálculo y determinación del monto de los tributos (aranceles, ITBIS, ISC, entre otros) que corresponde pagar por una declaración, con base en el valor en aduana y la clasificación arancelaria; su pago acreditado es condición para el levante. BL (Conocimiento de Embarque): contrato de transporte marítimo que acredita quién puede retirar la carga en el puerto de destino. BL Madre (Master BL): emitido por la naviera al agente de carga o consolidador, ampara la totalidad de la carga consolidada bajo un mismo embarque. BL Hijo (House BL): emitido por el agente de carga o consolidador a cada consignatario individual, ampara únicamente su porción de la carga dentro de un envío consolidado. Inspector (de aduanas): funcionario aduanero responsable de ejecutar el aforo (físico, documental o técnico), verificando que la mercancía y su documentación correspondan con lo declarado. Depósito Fiscal: recinto autorizado por la DGA, bajo control aduanero, donde la mercancía puede almacenarse con suspensión del pago de tributos hasta que se le asigne un régimen aduanero definitivo. Inspección: acto de examinar la mercancía y/o su documentación para verificar su conformidad con la declaración aduanera. Régimen Aduanero: tratamiento aplicable a la mercancía según su destino u operación. Contenedor: unidad de carga estandarizada utilizada para el transporte marítimo de mercancías, identificada por un número único y asegurada mediante un precinto de seguridad. Factura Comercial: documento emitido por el vendedor que respalda el valor de la transacción y describe la mercancía. Packing List (lista de empaque): documento que detalla el contenido, cantidad, peso y forma de embalaje de cada bulto de un envío, utilizado para cotejar la mercancía física con lo declarado.$$),

($$Recepción de entrada y salida de transporte marítimo$$, $$Simula el ciclo de arribo, recepción, descarga y salida de unidades de carga en el puerto. El colaborador aprende a validar la documentación de arribo (con especial atención al manifiesto de carga), a cotejar la carga física contra lo declarado, a registrar discrepancias, a coordinar la descarga bajo control aduanero y a autorizar la salida de unidades solo con levante autorizado y precinto verificado.$$),

($$Aforo (verificación de la declaración aduanera)$$, $$El aforo es la verificación de la declaración aduanera y se divide en tres modalidades. Aforo físico: inspección directa de la mercancía, verificación del precinto, comparación de lo físico con lo declarado, identificación de mercancía no amparada y levantamiento del acta de inspección con evidencia. Aforo documental: revisión de los documentos de soporte (factura comercial, conocimiento de embarque, lista de empaque, certificado de origen), verificando que estén completos y coherentes entre sí y con lo declarado, sin apertura física de la carga. Aforo técnico: evaluación especializada — clasificación arancelaria según el Sistema Armonizado, estudio de valor ante dudas razonables y solicitud de análisis técnico o merceológico cuando la composición del producto define su clasificación.$$),

($$Despacho aduanero$$, $$Gestiona la autorización de entrada o salida de la mercancía. Los tributos se calculan sobre el valor en aduana, y el levante solo procede cuando el pago está efectivamente acreditado; el levante es el acto que permite retirar la mercancía del control aduanero una vez cumplidas todas las obligaciones. Incluye el manejo de permisos y requisitos como VUCE, certificados e IGRA.$$),

($$Zona franca$$, $$Aborda las operaciones bajo el régimen especial de zonas francas: el beneficio de exención o suspensión de tributos sobre insumos destinados a la exportación, el tratamiento como importación cuando la mercancía sale al mercado local, y la importancia del control de inventarios para garantizar la trazabilidad entre lo ingresado y lo exportado.$$),

($$Exportación$$, $$Cubre los procedimientos para la salida legal de mercancías: la declaración de exportación como documento que ampara la operación, el cumplimiento de requisitos no arancelarios (permisos sanitarios y fitosanitarios) antes de autorizar la salida, y la confirmación de embarque que cierra el ciclo y respalda el control posterior.$$),

($$Servicio al Contribuyente$$, $$Prepara al personal para asistir a agentes aduanales y contribuyentes sobre el estatus de sus declaraciones. Exige dominar la terminología del puerto y las etapas del proceso: explicar qué significa el canal rojo, interpretar estados como pendiente de levante, definir términos como el DUA, y aplicar buenas prácticas de atención, traduciendo los tecnicismos a un lenguaje claro y cordial.$$),

($$Caso: Cambio de selectividad de la carga$$, $$Cada declaración recibe un canal de selectividad —rojo (inspección física), amarillo (revisión documental) o verde (levante sin inspección)— asignado por el sistema de gestión de riesgo. Un cambio de selectividad no se realiza a simple petición del contribuyente para agilizar: procede únicamente por la vía y los criterios formalmente establecidos. El colaborador debe explicar esto con claridad y sin generar expectativas incorrectas.$$),

($$Caso: Verificación de partida arancelaria$$, $$La partida arancelaria clasifica la mercancía en el arancel conforme al Sistema Armonizado y determina los impuestos y las regulaciones aplicables. Cuando el contribuyente tiene dudas sobre la clasificación, el colaborador lo orienta a verificar la partida correcta —apoyándose, por ejemplo, en el buscador de productos de la DGA— y le advierte que no debe elegirse una partida por conveniencia fiscal.$$),

($$Caso: Documento faltante, incorrecto o inconsistente$$, $$Es una de las causas más comunes de observación. Cuando falta un documento (por ejemplo, la factura comercial) o existe una inconsistencia entre documentos (cantidades que no coinciden entre la factura, el conocimiento de embarque y la lista de empaque), el despacho no avanza hasta que el contribuyente subsane: presente lo faltante o corrija la información. El colaborador debe indicar con precisión qué se debe corregir.$$),

($$Caso: Historial de importaciones de la empresa$$, $$El registro de las operaciones previas de una empresa aporta contexto a la operación en curso, apoya la gestión de riesgo y permite dar seguimiento a la trazabilidad del contribuyente. No es un instrumento para penalizar al importador frecuente, sino una herramienta de análisis y respuesta informada.$$),

($$Caso: Disposiciones$$, $$Las respuestas del área deben sustentarse en las disposiciones y la normativa vigente de la DGA, no en criterios personales. Cuando un contribuyente pregunta por un requisito nuevo o un cambio en el trámite, el colaborador se apoya en la disposición oficial correspondiente para explicar el fundamento de la exigencia.$$),

($$Caso: Oficio$$, $$El oficio es la comunicación formal escrita mediante la cual un contribuyente solicita a la DGA una gestión que no tiene una vía o formulario estándar dentro del sistema (por ejemplo, una corrección puntual, una excepción justificada o una solicitud especial sobre su expediente), o mediante la cual la propia DGA responde formalmente a dicha solicitud. El colaborador debe orientar al contribuyente sobre cuándo corresponde un trámite regular y cuándo corresponde dirigir un oficio, y sobre el canal correcto para radicarlo.$$),

($$Caso: Aires acondicionados (AIRA)$$, $$La importación de aires acondicionados tiene particularidades tributarias y regulatorias: además de los tributos generales, están gravados con el Impuesto Selectivo al Consumo (ISC) y, por contener gases refrigerantes, están sujetos a controles ambientales y de eficiencia energética. El colaborador debe conocer estas particularidades para orientar correctamente al contribuyente.$$),

($$Caso: ProIndustria (9% de ITBIS)$$, $$Las industrias acogidas al régimen de ProIndustria (Ley 392-07 de Competitividad e Innovación Industrial) gozan de un beneficio en el pago del ITBIS: en lugar de la tasa general del 18%, pagan el 9% (la mitad) al momento de desaduanizar, sobre materias primas, insumos, maquinarias y bienes de capital cuya partida arancelaria tenga tasa cero (0%). El colaborador debe reconocer este tratamiento especial y no confundirlo con una exención total.$$),

($$Caso: Reinspección$$, $$Cuando, tras el aforo, persisten dudas o inconsistencias sobre la mercancía, puede solicitarse una reinspección, es decir, una nueva verificación para aclararlas. No es una devolución de la mercancía ni una sanción: es un mecanismo de control para asegurar que la declaración corresponde con lo físico.$$),

($$Certificación digital y habilitación$$, $$Al completar y aprobar ambas partes de la inducción (Parte A general + Parte B de área), la plataforma genera automáticamente un certificado digital, que queda registrado en el perfil del colaborador y constituye un requisito formal para que el supervisor lo autorice a iniciar funciones. En ese momento, el estado del colaborador cambia de "Pendiente de habilitación" a "Habilitado".$$),

($$Capacitación continua$$, $$Más allá de la inducción inicial, SIFA acompaña al colaborador durante toda su trayectoria: permite acceder a actualizaciones cuando cambia la normativa, reforzar las debilidades detectadas en evaluaciones periódicas y tomar nuevos cursos según las necesidades institucionales. La formación se convierte en un proceso permanente y no en un evento único al ingreso.$$),

($$Portal del Contribuyente$$, $$Los importadores y exportadores acceden a un espacio diferenciado con cuatro módulos: Procedimientos de despacho de importación y exportación; Documentación correcta (qué documentos se requieren y cómo presentarlos); Normativa DGA (disposiciones y acuerdos vigentes); y Uso de la plataforma (cómo navegar el portal y aprovechar los recursos). El contribuyente opera con menos errores y retrasos, y el personal de Servicio al Contribuyente reduce la carga de consultas repetitivas.$$),

($$Glosario de términos aduaneros$$, $$DUA (Declaración Única Aduanera): documento que formaliza la operación ante la aduana. Declaración de mercancías: documento mediante el cual el importador o exportador informa a la aduana los datos de la mercancía (descripción, clasificación, valor, cantidad, origen y régimen); es la base para el aforo, la liquidación y el control aduanero. Manifiesto de carga: documento que relaciona la totalidad de las mercancías transportadas. BL / Conocimiento de embarque: contrato de transporte que acredita quién puede retirar la carga; BL Madre (Master BL) es emitido por la naviera al agente de carga o consolidador y ampara la totalidad de la carga consolidada; BL Hijo (House BL) es emitido por el agente de carga o consolidador a cada consignatario y ampara su porción específica dentro de un envío consolidado. Factura comercial: documento que respalda el valor de la transacción. Packing list (lista de empaque): detalla contenido, cantidad, peso y embalaje de cada bulto; se usa para cotejar la mercancía física con lo declarado. Certificado de origen: acredita la procedencia y permite aplicar trato arancelario preferencial. Contenedor: unidad de carga estandarizada para transporte marítimo, identificada por un número único y asegurada con precinto. Aforo: verificación de la declaración (física, documental o técnica). Inspector (de aduanas): funcionario que ejecuta el aforo, verificando que la mercancía y su documentación correspondan con lo declarado. Inspección: acto de examinar la mercancía y/o su documentación para verificar su conformidad con lo declarado. Liquidación: cálculo y determinación del monto de tributos a pagar por una declaración, con base en el valor en aduana y la clasificación arancelaria. Depósito fiscal: recinto autorizado por la DGA, bajo control aduanero, donde la mercancía se almacena con suspensión de tributos hasta que se le asigne un régimen aduanero definitivo. Canales de selectividad: rojo (inspección física), amarillo (revisión documental) y verde (levante sin inspección), asignados por gestión de riesgo. Levante: acto que autoriza el retiro de la mercancía del control aduanero. Precinto: sello de seguridad que garantiza que la carga no fue manipulada. Valor en aduana: base imponible sobre la que se calculan los tributos. Sistema Armonizado (SA): base internacional para la clasificación arancelaria. VUCE (Ventanilla Única de Comercio Exterior): plataforma donde se gestionan los permisos de las distintas instituciones. Régimen aduanero: tratamiento aplicable a la mercancía (importación a consumo, zona franca, exportación, etc.). RNC: Registro Nacional del Contribuyente, identificación de la empresa. Gestión de riesgo: mecanismo que asigna los controles según el nivel de riesgo de cada operación. Selectividad: proceso mediante el cual la gestión de riesgo asigna el canal de una declaración; su cambio responde a procedimientos y criterios formales. Partida arancelaria: código que clasifica la mercancía en el arancel según el Sistema Armonizado; define los impuestos y las regulaciones aplicables. Subsanar: corregir o completar un documento faltante, incorrecto o inconsistente para poder continuar el trámite. Disposición: acto normativo o administrativo de la DGA que establece reglas, requisitos o criterios de aplicación. Oficio: comunicación formal escrita para solicitar (o responder) una gestión que no tiene una vía o formulario estándar dentro del sistema. Historial de importaciones: registro de las operaciones previas de una empresa, usado para dar contexto y apoyar la gestión de riesgo y la trazabilidad. Reinspección: nueva verificación de la mercancía cuando persisten dudas o inconsistencias tras el aforo. ITBIS: Impuesto sobre Transferencia de Bienes Industrializados y Servicios; tasa general del 18%. ISC (Impuesto Selectivo al Consumo): impuesto que grava bienes específicos como aires acondicionados, bebidas alcohólicas y tabaco. ProIndustria: régimen de la Ley 392-07 de Competitividad e Innovación Industrial; entre sus beneficios, las industrias acogidas pagan el 9% de ITBIS sobre insumos y bienes de capital con partida a tasa arancelaria 0%. AIRA / aires acondicionados: categoría de importación con particularidades tributarias (ISC) y controles por sus gases refrigerantes y eficiencia energética. SIGA: Sistema Integrado de Gestión Aduanera, plataforma de la DGA para gestionar las declaraciones de importación y exportación.$$);
