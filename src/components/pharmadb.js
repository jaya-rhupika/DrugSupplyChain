import React, { useState, useEffect } from "react";
import { BrowserProvider, Contract } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../contract/drugsupplychainrbac";

export default function PharmacyDashboard({ account }) {
  const [contract, setContract] = useState(null);
  const [batchNumber, setBatchNumber] = useState("");
  const [customer, setCustomer] = useState("");
  const [ownedDrugs, setOwnedDrugs] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        if (!window.ethereum) throw new Error("Metamask not installed");

        const provider = new BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contractInstance = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        setContract(contractInstance);

        await loadOwnedDrugs(contractInstance);
      } catch (err) {
        console.error("Initialization Error:", err);
        setError(err.message);
      }
    };
    init();
  }, []);

  const loadOwnedDrugs = async (contractInstance) => {
    try {
      const allBatches = ["batch1", "batch2", "batch3"]; // Replace with your batch tracking or fetch logic
      const drugs = [];
      for (let batch of allBatches) {
        try {
          const data = await contractInstance.getDrug(batch);
          if (data.currentOwner.toLowerCase() === account.toLowerCase()) {
            drugs.push({ batchNumber: batch, ...data });
          }
        } catch {}
      }
      setOwnedDrugs(drugs);
    } catch (err) {
      console.error("Load Owned Drugs Error:", err);
      setError(err.message || "Failed to load drugs");
    }
  };

  const sellToCustomer = async () => {
    if (!contract) return;
    try {
      const tx = await contract.purchaseByCustomer(batchNumber, customer);
      await tx.wait();
      alert("Drug sold to customer successfully!");
      setBatchNumber("");
      setCustomer("");
      await loadOwnedDrugs(contract); // Refresh owned drugs
    } catch (err) {
      console.error("Sell Error:", err);
      setError(err.message || "Error selling drug");
      alert(`Failed to sell: ${err.message}`);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "40px", fontFamily: "Arial, sans-serif", backgroundColor: "#f0f4f8", minHeight: "90vh" }}>
      <div style={{ width: "500px", backgroundColor: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
        <h2 style={{ color: "#1e88e5", marginBottom: "20px" }}>Pharmacy Dashboard</h2>
        <p><strong>Connected Account:</strong> {account}</p>

        {error && <div style={{ color: "red", marginBottom: "15px" }}><strong>Error:</strong> {error}</div>}

        <div style={{ marginTop: "20px" }}>
          <h3>Sell Drug to Customer</h3>
          <input
            style={inputStyle}
            placeholder="Batch Number"
            value={batchNumber}
            onChange={e => setBatchNumber(e.target.value)}
          />
          <input
            style={inputStyle}
            placeholder="Customer Address"
            value={customer}
            onChange={e => setCustomer(e.target.value)}
          />
          <button style={buttonStyle} onClick={sellToCustomer}>Sell</button>
        </div>

        <div style={{ marginTop: "30px" }}>
          <h3>Drugs Owned</h3>
          {ownedDrugs.length === 0 ? <p>No drugs currently owned.</p> : (
            <ul>
              {ownedDrugs.map((drug, idx) => (
                <li key={idx}>
                  {drug.drugName} ({drug.batchNumber}) - Price: {drug.price.toString()} Wei
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  marginBottom: "12px",
  borderRadius: "6px",
  border: "1px solid #ccc",
  fontSize: "14px",
  outline: "none",
};

const buttonStyle = {
  backgroundColor: "#1e88e5",
  color: "#fff",
  border: "none",
  padding: "12px 25px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "16px",
  width: "100%",
  transition: "background 0.3s",
};
