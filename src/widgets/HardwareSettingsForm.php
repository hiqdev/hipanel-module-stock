<?php

namespace hipanel\modules\stock\widgets;

use hipanel\modules\stock\models\HardwareSettings;
use Yii;
use yii\base\Widget;
use yii\widgets\ActiveForm;

class HardwareSettingsForm extends Widget
{
    public HardwareSettings $model;

    /** @var array<string, list<array{name: string, type: string, prop_type: ?string, label: ?string, unit: ?string, options: ?list<string>}>> */
    public array $fields = [];

    public function run(): string
    {
        return $this->render('HardwareSettingsForm', ['model' => $this->model]);
    }

    public function field(ActiveForm $form, string $type, string $attribute): string
    {
        $name = "props[$type][$attribute]";
        $field = $this->findField($type, $attribute);
        $label = $this->model->getAttributeLabel($attribute);
        $unit = isset($field['unit']) ? Yii::t('hipanel:stock', $field['unit']) : null;

        if (!empty($field['options'])) {
            $value = (string) ($this->model->props[$type][$attribute] ?? '');
            $values = $value !== '' && !in_array($value, $field['options'], true)
                ? [$value, ...$field['options']]
                : $field['options'];
            $items = array_combine($values, array_map(static fn($v) => $unit ? "$v $unit" : $v, $values));

            return $form->field($this->model, $name)->dropDownList($items, ['prompt' => '--'])->label($label);
        }

        if (in_array($field['type'] ?? null, ['number', 'digits', 'integer'], true)) {
            $options = ($field['prop_type'] ?? null) === 'real' ? ['step' => 'any'] : [];

            return $form->field($this->model, $name)->input('number', $options)->label($label);
        }

        return $form->field($this->model, $name)
                    ->textInput(['value' => $this->model->props[$type][$attribute] ?? null])
                    ->label($label);
    }

    private function findField(string $type, string $attribute): array
    {
        foreach ($this->fields[$type] ?? [] as $field) {
            if (($field['name'] ?? null) === $attribute) {
                return $field;
            }
        }

        return [];
    }
}
