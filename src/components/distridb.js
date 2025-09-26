import React, { useState, useEffect } from "react";
import { BrowserProvider, Contract } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../contract/drugsupplychainrbac";

export default function DistributorDashboard({ account }) {
  const [contract, setContract] = useState(null);
  const [batchNumber, setBatchNumber] = useState("");
  const [pharmacy, setPharmacy] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        if (!window.ethereum) throw new Error("Metamask not installed");
        const provider = new BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contractInstance = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        setContract(contractInstance);
      } catch (err) {
        console.error("Initialization Error:", err);
        setError(err.message);
      }
    };
    init();
  }, []);

  const transferToPharmacy = async () => {
    if (!contract) return;
    try {
      const tx = await contract.transferToPharmacy(batchNumber, pharmacy);
      await tx.wait();
      alert("Drug transferred to pharmacy successfully!");
    } catch (err) {
      console.error("Transfer Error:", err);
      setError(err.message || "Error transferring drug");
      alert(`Transfer failed: ${err.message}`);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "40px", fontFamily: "Arial, sans-serif", backgroundColor: "#f0f4f8", minHeight: "90vh" }}>
      <div style={{ width: "400px", backgroundColor: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)" }}>
        <h2 style={{ color: "#1e88e5", marginBottom: "20px" }}>Distributor Dashboard</h2>
        <p><strong>Connected Account:</strong> {account}</p>

        {error && <div style={{ color: "red", marginBottom: "15px" }}><strong>Error:</strong> {error}</div>}

        <h3>Transfer to Pharmacy</h3>
        <input style={inputStyle} placeholder="Batch Number" value={batchNumber} onChange={e => setBatchNumber(e.target.value)} />
        <input style={inputStyle} placeholder="Pharmacy Address" value={pharmacy} onChange={e => setPharmacy(e.target.value)} />
        <button style={buttonStyle} onClick={transferToPharmacy}>Transfer</button>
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
