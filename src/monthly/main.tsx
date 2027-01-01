import Box from '@awsui/components-react/box';
import ColumnLayout from '@awsui/components-react/column-layout';
import Container from '@awsui/components-react/container';
import FormField from '@awsui/components-react/form-field';
import Header from '@awsui/components-react/header';
import Input from '@awsui/components-react/input';
import SpaceBetween from '@awsui/components-react/space-between';
import { useState } from 'react';
import { z } from 'zod';
import { levelToPoints } from './helpers/level-to-points';

export function Monthly() {
  const [value, setValue] = useState('');
  const trimmedValue = value.trim();
  const parsedValue = Number(trimmedValue.replace(',', '.'));
  const isValidValue =
    /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(trimmedValue) && z.number().gte(0).lte(20).safeParse(parsedValue).success;
  const errorText = trimmedValue && !isValidValue ? 'Неверное значение' : '';

  return (
    <Container
      header={
        <Header variant="h3" data-testid="monthly">
          Ежедневные Задания
        </Header>
      }
    >
      <ColumnLayout columns={2} variant="text-grid">
        <SpaceBetween direction="vertical" size="s">
          <FormField label="Уровень задания" constraintText="от 0 до 20" errorText={errorText}>
            <Input
              data-testid="level"
              inputMode="decimal"
              value={value}
              onChange={(event) => setValue(event.detail.value)}
            />
          </FormField>
        </SpaceBetween>
        <SpaceBetween size="l">
          {isValidValue && (
            <Box>
              <Box variant="awsui-key-label">Очки опыта</Box>
              <Box variant="awsui-value-large" data-testid="points">
                {levelToPoints(parsedValue)}
              </Box>
            </Box>
          )}
        </SpaceBetween>
      </ColumnLayout>
    </Container>
  );
}
