
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const mutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await apiRequest("POST", "/api/analyze", { input: text });
      return res.json();
    },
    onSuccess: (data) => {
      setOutput(data.output);
    },
  });

  return (
    <div style={{ padding: "20px" }}>
      <h1>Medical Inventory Assistant</h1>
      <div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter inventory data (e.g., Stock: 50, Usage: 10/day, Expiry: 2024-12-01)"
          style={{ width: "100%", height: "150px" }}
        />
      </div>
      <button 
        onClick={() => mutation.mutate(input)}
        disabled={mutation.isPending}
        style={{ marginTop: "10px", padding: "10px 20px" }}
      >
        {mutation.isPending ? "Analyzing..." : "Send"}
      </button>
      <div style={{ marginTop: "20px" }}>
        <h3>Recommendations:</h3>
        <textarea
          value={output}
          readOnly
          style={{ width: "100%", height: "300px", backgroundColor: "#f9f9f9" }}
        />
      </div>
    </div>
  );
}
