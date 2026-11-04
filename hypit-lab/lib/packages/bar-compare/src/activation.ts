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
import { renderBarCompare, defaultProps } from "./render.js";
import type { BarCompareProps } from "./render.js";

const module = { name: "@sokinl/bar-compare", version: "1" } as const;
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
          visual: value(renderBarCompare(
            inline<Timeline>(inputs.timeline),
            inline<SpatialFrame>(inputs.within),
            inline<TemporalWindow>(inputs.window),
            inputs.props ? inline<BarCompareProps>(inputs.props) : defaultProps
          ))
        },
        needs: {}
      })
    }
  ]
};

export const decodeSurface: StructuredSurfaceHandler = ({ element, resolveReference }) => {
  assertAttributes(element, ["id", "timeline", "within", ...temporalWindowAttributeNames, "badge", "title", "sub", "label6", "num6", "unit", "note6", "label7", "num7", "note7", "hlBadge", "hlTitle", "hlDesc"]);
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
  
  const attr_sub = optionalTextAttribute(element, "sub");
  if (attr_sub !== undefined) extractedProps["sub"] = attr_sub;
  
  const attr_label6 = optionalTextAttribute(element, "label6");
  if (attr_label6 !== undefined) extractedProps["label6"] = attr_label6;
  
  const attr_num6 = optionalTextAttribute(element, "num6");
  if (attr_num6 !== undefined) extractedProps["num6"] = attr_num6;
  
  const attr_unit = optionalTextAttribute(element, "unit");
  if (attr_unit !== undefined) extractedProps["unit"] = attr_unit;
  
  const attr_note6 = optionalTextAttribute(element, "note6");
  if (attr_note6 !== undefined) extractedProps["note6"] = attr_note6;
  
  const attr_label7 = optionalTextAttribute(element, "label7");
  if (attr_label7 !== undefined) extractedProps["label7"] = attr_label7;
  
  const attr_num7 = optionalTextAttribute(element, "num7");
  if (attr_num7 !== undefined) extractedProps["num7"] = attr_num7;
  
  const attr_note7 = optionalTextAttribute(element, "note7");
  if (attr_note7 !== undefined) extractedProps["note7"] = attr_note7;
  
  const attr_hlBadge = optionalTextAttribute(element, "hlBadge");
  if (attr_hlBadge !== undefined) extractedProps["hlBadge"] = attr_hlBadge;
  
  const attr_hlTitle = optionalTextAttribute(element, "hlTitle");
  if (attr_hlTitle !== undefined) extractedProps["hlTitle"] = attr_hlTitle;
  
  const attr_hlDesc = optionalTextAttribute(element, "hlDesc");
  if (attr_hlDesc !== undefined) extractedProps["hlDesc"] = attr_hlDesc;
  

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
    summary: "Dual bar comparative animation with real-time numeric counter and highlight summary",
    attributes: [
      ...temporalContextAttributeVocabulary,
      ...temporalWindowAttributeVocabulary,
      { name: "id", kind: "expression" as const, required: true, summary: "Scene ID" },
      { name: "within", kind: "expression" as const, required: true, summary: "Target frame" },
      ...["badge","title","sub","label6","num6","unit","note6","label7","num7","note7","hlBadge","hlTitle","hlDesc"].map(name => ({ name, kind: "literal" as const, required: false, summary: name }))
    ],
    children: [],
    ports: [{ name: "visual", type: compositionTypes.visualTrack, summary: "Visual Track" }],
    example: '<component:Scene id="bar-compare" timeline={main.timeline} within={canvas.bounds} during={window}/>'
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
