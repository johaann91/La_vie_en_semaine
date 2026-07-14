export default function Controls({ birthdate, setBirthdate, expectancy, setExpectancy, theme, setTheme, stats }) {
  return (
    <>
      <label htmlFor="birthdate">Date de naissance</label>
      <input
        id="birthdate"
        type="date"
        value={birthdate}
        onChange={(e) => setBirthdate(e.target.value)}
      />

      <label htmlFor="expectancy">Espérance de vie (années)</label>
      <input
        id="expectancy"
        type="number"
        min="1"
        max="120"
        value={expectancy}
        onChange={(e) => setExpectancy(e.target.value)}
      />

      <label htmlFor="theme">Thème</label>
      <select id="theme" value={theme} onChange={(e) => setTheme(e.target.value)}>
        <option value="ocean">Ocean</option>
        <option value="sunset">Sunset</option>
        <option value="forest">Forest</option>
        <option value="mono">Mono</option>
      </select>

      {stats && (
        <div className="stats">
          <div className="stat">
            <div className="num">{stats.ageYears}</div>
            <div className="lbl">âge actuel</div>
          </div>
          <div className="stat">
            <div className="num">{stats.pctLived}%</div>
            <div className="lbl">de vie vécue</div>
          </div>
          <div className="stat">
            <div className="num">{stats.livedWeeks.toLocaleString("fr-FR")}</div>
            <div className="lbl">semaines vécues</div>
          </div>
          <div className="stat">
            <div className="num">{stats.remainingWeeks.toLocaleString("fr-FR")}</div>
            <div className="lbl">semaines restantes*</div>
          </div>
        </div>
      )}
    </>
  );
}
