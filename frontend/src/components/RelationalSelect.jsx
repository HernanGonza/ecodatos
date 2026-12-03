import { useEffect, useState } from 'react';
import {
  Box,
  Text,
  Loader,
  Select,
  useMantineColorScheme,
} from '@mantine/core';
import { supabase } from "../lib/supabase";
import classes from './RelationalSelect.module.css';

const humanizar = (t) => {
  const x = String(t).replace(/[-_]/g, ' ');
  return x.charAt(0).toUpperCase() + x.slice(1);
};

export default function RelationalSelect({ field, value, onChange, disabled }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    const fetchOptions = async () => {
      if (!field.foreign_table) return;
      setLoading(true);
      setError(null);
      
      try {
        const { data, error: fetchError } = await supabase
          .from(field.foreign_table)
          .select('*')
          .order('id', { ascending: true });

        if (fetchError) throw fetchError;

        const formatted = data.map(item => ({
          value: String(item.id), 
          label: String(
            item.nombre || 
            item.nombre_municipio || 
            item.denominacion || 
            item.descripcion || 
            item.email || 
            item.cuit || 
            item.id
          )
        }));
        setOptions(formatted);
      } catch (err) {
        console.error(`Error cargando ${field.foreign_table}:`, err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOptions();
  }, [field.foreign_table]);

  if (error) {
    return (
      <Box>
        <Text c="red.6" size="xs" fw={700}>
          No se pudo cargar: {field.label || humanizar(field.campo)}
        </Text>
        <Text c="dimmed" size="xs">{error}</Text>
      </Box>
    );
  }

  return (
    <Box className={classes.wrapper}>
      <Select
        label={field.label || humanizar(field.campo)}
        placeholder={loading ? "Cargando..." : "Seleccionar opción"}
        value={value ? String(value) : null}
        onChange={(val) => onChange(val)}
        data={options}
        searchable
        clearable
        nothingFoundMessage="Sin resultados"
        disabled={loading || disabled}
        size="sm"
        radius="md"
        checkIconPosition="right"
        comboboxProps={{ transitionProps: { transition: 'pop', duration: 200 } }}
        className={classes.selectRoot}
        classNames={{
          input: classes.selectInput,
          label: classes.selectLabel,
          dropdown: classes.selectDropdown,
          option: classes.selectOption
        }}
        rightSection={loading ? <Loader size={14} color="verde" /> : null}
      />
      
      {loading && !options.length && (
        <Box className={classes.loaderWrapper}>
          <Text size="xs" fw={600} c="verde">
            Sincronizando datos...
          </Text>
        </Box>
      )}
    </Box>
  );
}