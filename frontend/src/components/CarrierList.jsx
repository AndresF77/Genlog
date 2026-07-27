export default function CarrierList({ carriers, fromCity, toCity }) {
  if (!carriers?.length) {
    return null;
  }

  return (
    <section className="carrier-list">
      <h2>
        Top carriers: {fromCity} → {toCity}
      </h2>
      <ul>
        {carriers.map((carrier) => (
          <li key={carrier.name} className="carrier-item">
            <span className="carrier-name">{carrier.name}</span>
            <span className="carrier-volume">{carrier.trucks_per_day} Trucks/Day</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
