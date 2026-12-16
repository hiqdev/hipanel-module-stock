<?php

use hipanel\modules\stock\models\HardwareSettings;
use hipanel\modules\stock\widgets\HardwareSettingsForm;

/* @var HardwareSettings $model */
/* @var array $fields */

echo HardwareSettingsForm::widget(['model' => $model, 'fields' => $fields]);