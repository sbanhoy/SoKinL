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
import { renderHook, defaultProps } from "./render.js";
import type { HookProps } from "./render.js";

const module = { name: "@sokinl/hook", version: "1" } as const;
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
          visual: value(renderHook(
            inline<Timeline>(inputs.timeline),
            inline<SpatialFrame>(inputs.within),
            inline<TemporalWindow>(inputs.window),
            inputs.props ? inline<HookProps>(inputs.props) : defaultProps
          ))
        },
        needs: {}
      })
    }
  ]
};

export const decodeSurface: StructuredSurfaceHandler = ({ element, resolveReference }) => {
  assertAttributes(element, ["id", "timeline", "within", ...temporalWindowAttributeNames, "badge1", "badge2", "line1", "statNumber", "line2", "card1Title", "card1Desc", "card2Title", "card2Desc"]);
  const id = textAttribute(element, "id");
  const context = resolveTemporalContext({ element, resolveReference });
  const window = resolveTemporalWindowReference({ element, resolveReference });
  const rawWithin = element.attributes["within"];
  if (typeof rawWithin !== "object" || rawWithin.kind !== "reference") throw new Error("within must be a reference");
  const within = resolveReference(rawWithin.path);
  if (within === undefined || !sameType(within.type, spatialTypes.frame)) throw new Error("within has wrong type");

  // Extract props from attributes with fallbacks
  const extractedProps: any = { ...defaultProps };
  
  const attr_badge1 = optionalTextAttribute(element, "badge1");
  if (attr_badge1 !== undefined) extractedProps["badge1"] = attr_badge1;
  
  const attr_badge2 = optionalTextAttribute(element, "badge2");
  if (attr_badge2 !== undefined) extractedProps["badge2"] = attr_badge2;
  
  const attr_line1 = optionalTextAttribute(element, "line1");
  if (attr_line1 !== undefined) extractedProps["line1"] = attr_line1;
  
  const attr_statNumber = optionalTextAttribute(element, "statNumber");
  if (attr_statNumber !== undefined) extractedProps["statNumber"] = attr_statNumber;
  
  const attr_line2 = optionalTextAttribute(element, "line2");
  if (attr_line2 !== undefined) extractedProps["line2"] = attr_line2;
  
  const attr_card1Title = optionalTextAttribute(element, "card1Title");
  if (attr_card1Title !== undefined) extractedProps["card1Title"] = attr_card1Title;
  
  const attr_card1Desc = optionalTextAttribute(element, "card1Desc");
  if (attr_card1Desc !== undefined) extractedProps["card1Desc"] = attr_card1Desc;
  
  const attr_card2Title = optionalTextAttribute(element, "card2Title");
  if (attr_card2Title !== undefined) extractedProps["card2Title"] = attr_card2Title;
  
  const attr_card2Desc = optionalTextAttribute(element, "card2Desc");
  if (attr_card2Desc !== undefined) extractedProps["card2Desc"] = attr_card2Desc;
  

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
    summary: "Tech brief hook headline with badges, big stat number and dual cards",
    attributes: [
      ...temporalContextAttributeVocabulary,
      ...temporalWindowAttributeVocabulary,
      { name: "id", kind: "expression" as const, required: true, summary: "Scene ID" },
      { name: "within", kind: "expression" as const, required: true, summary: "Target frame" },
      ...["badge1","badge2","line1","statNumber","line2","card1Title","card1Desc","card2Title","card2Desc"].map(name => ({ name, kind: "literal" as const, required: false, summary: name }))
    ],
    children: [],
    ports: [{ name: "visual", type: compositionTypes.visualTrack, summary: "Visual Track" }],
    example: '<component:Scene id="hook" timeline={main.timeline} within={canvas.bounds} during={window}/>'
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
