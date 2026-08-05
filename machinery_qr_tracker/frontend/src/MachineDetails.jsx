import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function MachineDetails() {
  const { qrId } = useParams();

  const [machine, setMachine] = useState(null);

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/machines/qr/${qrId}`)
      .then((response) => response.json())
      .then((data) => setMachine(data))
      .catch((error) => console.error(error));
  }, [qrId]);

  if (!machine) {
    return <h2>Loading machine...</h2>;
  }

  return (
    <div style={{ padding: "30px" }}>
      <h1>{machine.machine_id}</h1>
      <h2>{machine.type}</h2>

      <hr />

      <p><b>QR ID:</b> {machine.qr_id}</p>
      <p><b>Model:</b> {machine.model}</p>
      <p><b>Status:</b> {machine.status}</p>
      <p><b>Site:</b> {machine.site_id}</p>
      <p><b>Operator:</b> {machine.operator_id}</p>
      <p><b>Check Out:</b> {machine.check_out || "N/A"}</p>
      <p><b>Expected Return:</b> {machine.expected_return || "N/A"}</p>
      <p><b>Engine Hours:</b> {machine.engine_hours}</p>
      <p><b>Idle Hours:</b> {machine.idle_hours}</p>
      <p><b>Geofence:</b> {machine.geofence_status}</p>

      <h3>Current Location</h3>

      <p>
        {machine.latitude}, {machine.longitude}
      </p>
    </div>
  );
}

export default MachineDetails;