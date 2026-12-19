import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button, Celebrate } from "../../../contracts/ui";
import { timing } from "../../../contracts/ui/motion";
import { cases } from "../data/code";
import type { Run } from "../runner/worker";
const Editor = dynamic(
  async () => {
    const m = await import("@monaco-editor/react");
    m.loader.config({ paths: { vs: window.location.origin + "/monaco/vs" } });
    return m.default;
  },
  {
    ssr: false,
    loading: () => <div className="animate-pulse h-60 bg-slate-200" />,
  },
);
export function CodeEditor({
  readOnly,
  code,
  change,
}: {
  readOnly: boolean;
  code: string;
  change: (v: string) => void;
}) {
  return (
    <Editor
      theme="vs-dark"
      language="javascript"
      height="260px"
      value={code}
      onChange={(v) => change(v || "")}
      options={{
        readOnly,
        fontSize: 14,
        minimap: { enabled: false },
        lineNumbersMinChars: 2,
        wordWrap: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        padding: { top: 16 },
      }}
    />
  );
}
export function TestRunner({ result }: { result?: Run }) {
  return (
    <div aria-live="polite">
      {result?.error}
      {cases.map(({ n, value }, i) => (
        <motion.div
          className="py-4 border-b"
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.08 }}
        >
          <b
            className={result?.passed[i] ? "text-emerald-700" : "text-rose-700"}
          >
            {!result ? "Pending" : result.passed[i] ? "✓ Passed" : "✕ Failed"}
          </b>
          <p>
            {n === 0
              ? "An empty cart"
              : "An order with " + n + " item" + (n > 1 ? "s" : "")}{" "}
            shows a {value}-minute estimate.
          </p>
        </motion.div>
      ))}
      {result?.passed.length === cases.length &&
        result.passed.every(Boolean) && <Celebrate />}
    </div>
  );
}
export function Pipeline({ stage, error }: { stage: number; error?: string }) {
  return (
    <>
      <div className="flex text-xs gap-1">
        {["Build", "Test", "Review", "Deploy 10%", "Deploy 100%"].map(
          (s, i) => (
            <div key={s} className="flex-1">
              <motion.div
                className="rounded h-2 mb-2"
                initial={{ width: 0 }}
                animate={{
                  width: "100%",
                  backgroundColor:
                    i < stage
                      ? "var(--success)"
                      : stage === 1 && i === 1
                        ? "var(--danger)"
                        : "#ddd",
                }}
                transition={{ duration: timing.medium }}
              />
              {s}
            </div>
          ),
        )}
      </div>
      {stage === 1 && (
        <p className="text-rose-700">
          Test failed · {error || "Empty cart returned 25 instead of 0."}
        </p>
      )}
    </>
  );
}
export function PullRequest({
  code,
  resolve,
}: {
  code: string;
  resolve: (i: number, s: string) => void;
}) {
  const [answers, set] = useState(["", ""]);
  return (
    <>
      {code.split("\n").map((line, i) => (
        <div key={i}>
          <code className="block bg-green-50 py-1 whitespace-pre-wrap break-all">
            {i + 1} + {line}
          </code>
          {[0, code.includes("return calculate(items)") ? 2 : 3].includes(
            i,
          ) && (
            <div className="p-3 border rounded-lg space-y-2">
              <b>👩🏽‍💻 Isha · Reviewer</b>
              <p>
                {i
                  ? "An empty cart would show 25 minutes. Can you handle zero?"
                  : "Could we rename items to itemCount?"}
              </p>
              {answers[i] ? (
                answers[i]
              ) : (
                <form
                  className="flex flex-wrap gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const s =
                      String(
                        new FormData(e.currentTarget).get("reply"),
                      ).trim() || "Resolved";
                    const a = [...answers];
                    a[i] = s;
                    set(a);
                    resolve(i, s);
                  }}
                >
                  <input
                    className="w-36"
                    name="reply"
                    placeholder="Reply (optional)"
                  />
                  <Button variant="outline">Reply / resolve</Button>
                </form>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
