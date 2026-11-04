import {
  assertAttributes,
  createMarkupSurfaceFacet,
  textAttribute,
  optionalTextAttribute,
  type StructuredSurfaceHandler,
  type SurfaceResolvedReference
} from "@hypit/hypit/markup";
import { canonicalize, sameType } from "@hypit/hypit/protocol";
import { sealGraphFragment } from "@hypit/hypit/author";
import type { ProducerPackage } from "@hypit/hypit/producer";
import type { AdmissionPackage } from "@hypit/hypit/admission";
import type { ModuleManifest } from "@hypit/hypit/protocol";
import { compositionTypes } from "@hypit/composition";
import { timelineTypes, type Timeline } from "@hypit/timeline";
import { spatialTypes, type SpatialFrame } from "@hypit/spatial";
import { temporalTypes, type TemporalWindow } from "@hypit/temporal";
import {
  resolveTemporalContext,
  resolveTemporalWindowReference,
  temporalContextAttributeVocabulary,
  temporalWindowAttributeNames,
  temporalWindowAttributeVocabulary
} from "@hypit/temporal/markup";
import { createProducerPackageFacet } from "@hypit/hypit/producer";
import { createAdmissionPackageFacet } from "@hypit/hypit/admission";
import { renderCompareTable, defaultProps } from "./render.js";
import type { CompareTableProps } from "./render.js";

const module = { name: "@sokinl/compare-table", version: "1" } as const;
const producers = {
  render: { module, name: "render" }
};

export const manifest: ModuleManifest = {
  format: "hypit.module@1",
  ...module,
  dependencies: [
    compositionTypes.visualTrack,
    timelineTypes.timeline,
    spatialTypes.frame,
    temporalTypes.window
  ].map(type => ({ module: type.module })),
  types: [{ name: "Props" }],
  capabilities: [],
  producers: [
    {
      name: "render",
      inputs: [
        { name: "timeline", type: timelineTypes.timeline },
        { name: "within", type: spatialTypes.frame },
        { name: "window", type: temporalTypes.window },
        { name: "props", type: { module, name: "Props" } }
      ],
      outputs: [
        { name: "visual", type: compositionTypes.visualTrack }
      ],
      needs: []
    }
  ]
};

const inline = <T>(record: { value: { kind: string; value?: unknown } } | undefined): T => {
  if (record?.value.kind !== "inline") throw new Error("Component inputs must be inline values.");
  return record.value.value as T;
};
const value = (data: unknown) => ({ kind: "inline" as const, value: canonicalize(data) });

const component: ProducerPackage & AdmissionPackage = {
  producers: [
    {
      producer: producers.render,
      handler: ({ inputs }: any) => ({
        outputs: {
          visual: value(renderCompareTable(
            inline<Timeline>(inputs.timeline),
            inline<SpatialFrame>(inputs.within),
            inline<TemporalWindow>(inputs.window),
            inputs.props ? inline<CompareTableProps>(inputs.props) : defaultProps
          ))
        },
        needs: {}
      })
    }
  ]
};

export const decodeSurface: StructuredSurfaceHandler = ({ element, resolveReference }) => {
  assertAttributes(element, ["id", "timeline", "within", ...temporalWindowAttributeNames, "badge", "title", "col1Header", "col2Header", "r1Label", "r1V1", "r1V2", "r2Label", "r2V1", "r2V2", "r3Label", "r3V1", "r3V2"]);
  const id = textAttribute(element, "id");
  const context = resolveTemporalContext({ element, resolveReference });
  const window = resolveTemporalWindowReference({ element, resolveReference });
  const rawWithin = element.attributes["within"];
  if (typeof rawWithin !== "object" || rawWithin.kind !== "reference") throw new Error("within must be a reference");
  const within = resolveReference(rawWithin.path);
  if (within === undefined || !sameType(within.type, spatialTypes.frame)) throw new Error("within has wrong type");

  // Extract props from attributes with fallbacks
  const extractedProps: any = { ...defaultProps };
  
  const attr_badge = optionalTextAttribute(element, "badge");
  if (attr_badge !== undefined) extractedProps["badge"] = attr_badge;
  
  const attr_title = optionalTextAttribute(element, "title");
  if (attr_title !== undefined) extractedProps["title"] = attr_title;
  
  const attr_col1Header = optionalTextAttribute(element, "col1Header");
  if (attr_col1Header !== undefined) extractedProps["col1Header"] = attr_col1Header;
  
  const attr_col2Header = optionalTextAttribute(element, "col2Header");
  if (attr_col2Header !== undefined) extractedProps["col2Header"] = attr_col2Header;
  
  const attr_r1Label = optionalTextAttribute(element, "r1Label");
  if (attr_r1Label !== undefined) extractedProps["r1Label"] = attr_r1Label;
  
  const attr_r1V1 = optionalTextAttribute(element, "r1V1");
  if (attr_r1V1 !== undefined) extractedProps["r1V1"] = attr_r1V1;
  
  const attr_r1V2 = optionalTextAttribute(element, "r1V2");
  if (attr_r1V2 !== undefined) extractedProps["r1V2"] = attr_r1V2;
  
  const attr_r2Label = optionalTextAttribute(element, "r2Label");
  if (attr_r2Label !== undefined) extractedProps["r2Label"] = attr_r2Label;
  
  const attr_r2V1 = optionalTextAttribute(element, "r2V1");
  if (attr_r2V1 !== undefined) extractedProps["r2V1"] = attr_r2V1;
  
  const attr_r2V2 = optionalTextAttribute(element, "r2V2");
  if (attr_r2V2 !== undefined) extractedProps["r2V2"] = attr_r2V2;
  
  const attr_r3Label = optionalTextAttribute(element, "r3Label");
  if (attr_r3Label !== undefined) extractedProps["r3Label"] = attr_r3Label;
  
  const attr_r3V1 = optionalTextAttribute(element, "r3V1");
  if (attr_r3V1 !== undefined) extractedProps["r3V1"] = attr_r3V1;
  
  const attr_r3V2 = optionalTextAttribute(element, "r3V2");
  if (attr_r3V2 !== undefined) extractedProps["r3V2"] = attr_r3V2;
  

  const inputs = [
    { name: "timeline", type: timelineTypes.timeline },
    { name: "within", type: spatialTypes.frame },
    { name: "window", type: temporalTypes.window },
    { name: "props", type: { module, name: "Props" } }
  ];
  const bindings: Record<string, SurfaceResolvedReference["ref"]> = {
    timeline: context.timeline.ref,
    within: within.ref,
    window: window.ref,
    props: { kind: "record", id: `${id}.props` }
  };
  const input = (name: string) => ({ kind: "fragment-input" as const, name });
  const operation = (name: string) => ({ kind: "fragment-operation" as const, operation: name });
  const operations = [
    {
      id: "render",
      producer: producers.render,
      inputs: {
        timeline: input("timeline"),
        within: input("within"),
        window: input("window"),
        props: input("props")
      },
      result: { kind: "output" as const, name: "visual" }
    }
  ];
  const fragment = sealGraphFragment({
    inputs,
    operations,
    exports: [{ name: "visual", type: compositionTypes.visualTrack, root: operation("render") }]
  });
  return {
    records: [{
      id: `${id}.props`,
      type: { module, name: "Props" },
      value: value(extractedProps),
      range: element.range
    }],
    fragments: [fragment],
    components: [{ id, fragment: fragment.id, inputs: bindings, outputs: { visual: `${id}.visual` }, range: element.range }],
    exports: [`${id}.visual`]
  };
};

const declaration = {
  name: "scene",
  tag: "Scene",
  mode: "structured" as const,
  outputs: [compositionTypes.visualTrack, { module, name: "Props" }],
  vocabulary: {
    summary: "Structured 2-column by 3-row comparative matrix with highlighted active column",
    attributes: [
      ...temporalContextAttributeVocabulary,
      ...temporalWindowAttributeVocabulary,
      { name: "id", kind: "expression" as const, required: true, summary: "Scene ID" },
      { name: "within", kind: "expression" as const, required: true, summary: "Target frame" },
      ...["badge","title","col1Header","col2Header","r1Label","r1V1","r1V2","r2Label","r2V1","r2V2","r3Label","r3V1","r3V2"].map(name => ({ name, kind: "literal" as const, required: false, summary: name }))
    ],
    children: [],
    ports: [{ name: "visual", type: compositionTypes.visualTrack, summary: "Visual Track" }],
    example: '<component:Scene id="compare-table" timeline={main.timeline} within={canvas.bounds} during={window}/>'
  }
};

export const hypitPackage = {
  format: "hypit.package@1" as const,
  modules: [{ manifest }],
  facets: [
    createProducerPackageFacet(component),
    createAdmissionPackageFacet(component),
    createMarkupSurfaceFacet({ module, declaration, handler: decodeSurface })
  ]
};
export default hypitPackage;
