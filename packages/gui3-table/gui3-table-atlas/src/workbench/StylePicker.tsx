import { looks } from "./catalog";
export function StylePicker({
  look,
  select,
  night,
}: {
  look: string;
  select: (s: string) => void;
  night: boolean;
}) {
  return (
    <div className="styles">
      {looks.map(([id, name, description]) => (
        <button
          className="style-choice"
          key={id}
          aria-pressed={look === id}
          onClick={() => select(id)}
        >
          <span className="style-title">
            {name}
            {look === id && <small>Selected</small>}
          </span>
          <span
            className="ta-example style-sample"
            aria-hidden="true"
            data-look={id}
            data-night={night}
            data-density="compact"
          >
            <table>
              <thead>
                <tr>
                  <th>Site</th>
                  <th>Area</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Mekong</td>
                  <td>477</td>
                  <td>Review</td>
                </tr>
                <tr>
                  <td>Osaka</td>
                  <td>948</td>
                  <td>Ready</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td>Total</td>
                  <td>1,425</td>
                  <td>2 sites</td>
                </tr>
              </tfoot>
            </table>
          </span>
          <span>{description}</span>
        </button>
      ))}
    </div>
  );
}
