import type { ProfessionalObjective } from "@/types/profile";
import { FormField } from "@/components/ui/FormField";
import { FormSection } from "@/components/ui/FormSection";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

interface ProfessionalObjectiveSectionProps {
  data: ProfessionalObjective;
  onChange: (data: ProfessionalObjective) => void;
}

export function ProfessionalObjectiveSection({
  data,
  onChange,
}: ProfessionalObjectiveSectionProps) {
  const update = (field: keyof ProfessionalObjective, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <FormSection
      title="Objetivo Profissional"
      description="Descreva sua meta de carreira e o tipo de oportunidade que busca."
    >
      <FormField label="Cargo desejado" htmlFor="desiredRole" required>
        <Input
          id="desiredRole"
          value={data.desiredRole}
          onChange={(e) => update("desiredRole", e.target.value)}
          placeholder="Ex: Desenvolvedor Front-end"
          required
        />
      </FormField>

      <FormField
        label="Resumo profissional"
        htmlFor="summary"
        required
        hint="Breve apresentação sobre sua experiência e objetivos."
      >
        <Textarea
          id="summary"
          value={data.summary}
          onChange={(e) => update("summary", e.target.value)}
          placeholder="Descreva sua trajetória, principais competências e o que busca profissionalmente..."
          rows={5}
          required
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Modelo de trabalho" htmlFor="workModel">
          <Select
            id="workModel"
            value={data.workModel}
            onChange={(e) => update("workModel", e.target.value)}
          >
            <option value="">Selecione</option>
            <option value="presencial">Presencial</option>
            <option value="remoto">Remoto</option>
            <option value="hibrido">Híbrido</option>
          </Select>
        </FormField>

        <FormField label="Disponibilidade" htmlFor="availability">
          <Input
            id="availability"
            value={data.availability}
            onChange={(e) => update("availability", e.target.value)}
            placeholder="Ex: Imediata, 30 dias"
          />
        </FormField>
      </div>
    </FormSection>
  );
}
