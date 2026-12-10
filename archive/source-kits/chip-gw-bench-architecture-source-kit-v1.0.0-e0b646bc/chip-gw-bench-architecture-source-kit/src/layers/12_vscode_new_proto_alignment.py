#!/usr/bin/env python3
"""
Align the full architecture end-to-end so a brand-new .proto service joins
Chip-GW and is immediately accessible from VS Code Client with ZERO Chip-GW
recompiles, ZERO VS Code extension rebuilds, and ZERO cross-layer conflicts.
"""
import json
import shutil

SRC = "dist/chip_gw_mesh_architecture.html"
PREV = "dist/.chip_gw_mesh_architecture.html.tmp"

shutil.copy2(SRC, PREV)

TS_VSCODE_REFLECTION_CLIENT = r"""// Zero-Rebuild VS Code Client: discovers & invokes ANY brand-new .proto service
// on Chip-GW :19001 at runtime via gRPC Server Reflection + FileDescriptorSet (.pb).
import * as grpc from "@grpc/grpc-js";
import * as protobuf from "protobufjs";
import * as descriptor from "protobufjs/ext/descriptor";

export async function invokeNewProtoFromVSCode(
  gwAddr: string,                  // e.g. "10.0.1.25:19001" (discovered via $SRV.INFO)
  fdsBytes: Uint8Array,            // Pulled live from Chip-GW gRPC Server Reflection
  fullMethod: string,              // e.g. "/serdes.v1.SerdesEyeService/RunEyeScan"
  reqPayload: Record<string, unknown>
): Promise<Record<string, unknown>> {
  // 1) Decode FileDescriptorSet dynamically -> ZERO VS Code extension rebuild!
  const root = (protobuf.Root as any).fromDescriptor(descriptor.FileDescriptorSet.decode(fdsBytes));
  const [, svcName, methodName] = fullMethod.split("/");
  const svc = root.lookupService(svcName);
  const method = svc.methods[methodName].resolve();
  const ReqType = method.resolvedRequestType;
  const ResType = method.resolvedResponseType;

  // 2) Call typed .proto RPC directly over Chip-GW :19001 HTTP/2 channel
  const client = new grpc.Client(gwAddr, grpc.credentials.createInsecure());
  return new Promise((resolve, reject) => {
    client.makeUnaryRequest(
      fullMethod,
      (obj) => Buffer.from(ReqType.encode(ReqType.create(obj)).finish()),
      (buf) => ResType.toObject(ResType.decode(buf)),
      reqPayload,
      new grpc.Metadata(),
      { deadline: new Date(Date.now() + 1500) },
      (err, res) => {
        client.close();
        err ? reject(err) : resolve(res as Record<string, unknown>);
      }
    );
  });
}"""

with open(SRC, "r", encoding="utf-8") as f:
    html = f.read()

# 1. Update COMPONENTS.client_vscode so the live Inspector & (i) Popover reflect BOTH Path A & Path B (Reflection)
old_client_sub = "subjects: 'Publishes $SRV.INFO; calls frozen envelope gRPC TriggerServiceApi, ListServices & SubscribeEvents',"
new_client_sub = "subjects: 'Discovers via $SRV.INFO; calls Path A Frozen Envelope OR Path B any new .proto RPC via live gRPC Server Reflection (0 GW/VSCode rebuild)',"
assert old_client_sub in html, "old_client_sub not found"
html = html.replace(old_client_sub, new_client_sub, 1)

# 2. Update S6 Step 5 & Step 8 to explicitly show VS Code dynamic FileDescriptorSet Reflection (0 VS Code rebuild!)
old_s6_5 = "label: 'Typed gRPC /serdes.v1.SerdesEyeService/RunEyeScan on :19001'"
new_s6_5 = "label: 'VS Code pulls .pb via Reflection -> invokes /serdes.v1.SerdesEyeService/RunEyeScan (:19001)'"
assert old_s6_5 in html, "old_s6_5 not found"
html = html.replace(old_s6_5, new_s6_5, 1)

# 3. Update the interactive testProtoRoute() output to include Step 5: VS Code Dynamic Reflection Access + Consistency Check
old_route_end = """'<div><div style="font-size:10px;text-transform:uppercase;color:var(--vsc-muted)">4. Guardrail &amp; Owner Status</div><div>' + statusHtml + '</div><div class="mono" style="font-size:10px;color:var(--vsc-muted);margin-top:2px">Bulkhead: Sem(16)[' + esc(svcKey) + '] · Queue: "q"</div></div>';"""
new_route_end = """'<div><div style="font-size:10px;text-transform:uppercase;color:var(--vsc-muted)">4. VS Code Client Access</div><div class="mono" style="font-weight:600">Reflection (.pb) -> Auto-UI + Typed Call</div><div class="mono" style="font-size:10px;color:var(--vsc-muted);margin-top:2px">0 GW Rebuild · 0 VS Code Rebuild</div></div>' +
        '<div><div style="font-size:10px;text-transform:uppercase;color:var(--vsc-muted)">5. Guardrail &amp; Alignment</div><div>' + statusHtml + '</div><div class="mono" style="font-size:10px;color:var(--vsc-muted);margin-top:2px">Sem(16)[' + esc(svcKey) + '] · Queue: "q" · HAL P0-P3</div></div>';"""
assert old_route_end in html, "old_route_end not found"
html = html.replace(old_route_end, new_route_end, 1)

# 4. Upgrade S6's TypeScript tab to the complete zero-rebuild VS Code Reflection Client
TS_JSON = json.dumps(TS_VSCODE_REFLECTION_CLIENT)
UPGRADE_TS_JS = """
    (function upgradeVsCodeReflectionSnippet() {
      if (typeof SEQUENCE_CODE_EXAMPLES === 'object' && SEQUENCE_CODE_EXAMPLES['seq-setup-new-proto']) {
        var tabs = SEQUENCE_CODE_EXAMPLES['seq-setup-new-proto'].tabs;
        if (tabs && tabs.length >= 4) {
          tabs[3].lang = 'TypeScript · VS Code Reflection Client';
          tabs[3].filename = 'ext/src/dynamicProtoClient.ts';
          tabs[3].code = """ + TS_JSON + """;
        }
      }
      var curItem = (typeof ATLAS_CASES !== 'undefined')
        ? ATLAS_CASES.find(function(c) { return c.id === vscState.activeCaseId; })
        : null;
      if (curItem && typeof window.renderBelowCodeExample === 'function') {
        window.renderBelowCodeExample(curItem, 0);
      }
    })();
"""

last_script_end = html.rfind("</script>")
assert last_script_end != -1
html = html[:last_script_end] + UPGRADE_TS_JS + "\n  " + html[last_script_end:]

with open(SRC, "w", encoding="utf-8") as f:
    f.write(html)

print("SUCCESS: Aligned New .proto -> Chip-GW -> VS Code Zero-Rebuild Reflection Client across the entire studio ->", SRC, f"({len(html)} bytes)")
