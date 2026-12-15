import React from "react";
import { useApp } from "../../store/AppContext.jsx";
import { applyCoachAction } from "../../engine/coach.js";
import { previewProgramWeekDeferral } from "../../engine/program-deferrals.js";
import { addDays, dateLabel } from "../../engine/utils.js";
import { Modal, Button, Badge, Icon } from "../ui.jsx";

export default function DeferProgramWeekModal() {
  const { p, updateProfile, closeModal, notify } = useApp();
  const preview = previewProgramWeekDeferral(p),
    nextWeek = addDays(preview.weekStart, 7),
    disabled = preview.alreadyDeferred || !preview.shifted.length;

  function confirm() {
    try {
      const { profile, detail } = applyCoachAction(p, { type: "defer-week" });
      updateProfile(() => profile);
      closeModal();
      notify(detail);
    } catch (error) {
      notify(error.message, "error");
    }
  }

  return (
    <Modal
      title="Mettre cette semaine en repos ?"
      subtitle={`${dateLabel(preview.weekStart, { day: "numeric", month: "long" })} — ${dateLabel(preview.weekEnd, { day: "numeric", month: "long" })}`}
      onClose={closeModal}
    >
      {preview.alreadyDeferred ? (
        <div className="week-deferral-summary">
          <Badge color="amber">DÉJÀ REPORTÉE</Badge>
          <p>
            Cette semaine a déjà été déclarée en repos. Le programme ne sera pas
            décalé une seconde fois.
          </p>
        </div>
      ) : !preview.shifted.length ? (
        <div className="week-deferral-summary">
          <Badge color="amber">AUCUNE SÉANCE À DÉCALER</Badge>
          <p>
            Aucune séance planifiée cette semaine ou à venir n’a été trouvée. Le
            calendrier ne sera pas modifié.
          </p>
        </div>
      ) : (
        <>
          <div className="week-deferral-summary">
            <Icon name="CalendarClock" size={22} />
            <div>
              <strong>
                {preview.shifted.length} blocs du programme glissent de 7 jours
              </strong>
              <p>
                {preview.currentWeekCount} bloc(s) encore prévu(s) cette semaine
                {preview.futureCount
                  ? ` et ${preview.futureCount} bloc(s) déjà prévu(s) plus tard`
                  : ""}
                .
              </p>
            </div>
          </div>
          <ul className="week-deferral-details">
            <li>
              La semaine du {dateLabel(preview.weekStart)} devient une semaine
              de repos.
            </li>
            <li>
              Les séances qui restent à faire cette semaine seront proposées à
              partir du {dateLabel(nextWeek)} ; la suite du programme sera
              décalée aussi.
            </li>
            <li>
              Les séances déjà réalisées, les séries enregistrées et les séances
              partiellement faites restent dans l’historique, sans duplication.
            </li>
            {preview.carryOvers.length > 0 && (
              <li>
                {preview.carryOvers.length} report(s) déjà prévu(s) la semaine
                prochaine pour une séance manquée cette semaine y restent.
              </li>
            )}
          </ul>
        </>
      )}
      <div className="modal-actions">
        <Button variant="secondary" onClick={closeModal}>
          Annuler
        </Button>
        <Button
          variant="primary"
          icon="CalendarClock"
          disabled={disabled}
          onClick={confirm}
        >
          Confirmer le décalage de 7 jours
        </Button>
      </div>
    </Modal>
  );
}
