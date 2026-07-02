'use client';

import React, { useState, useEffect } from 'react';
import { Box, Typography, List, ListItem, ListItemIcon, ListItemText, TextField, IconButton, Button, Chip } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';

interface EditableListSectionProps {
  title: string;
  items: string[];
  icon: React.ReactNode;
  emptyPlaceholder: string;
  addButtonText: string;
  onSave: (newItems: string[]) => Promise<boolean>;
  isChipLayout?: boolean; // Para seção de participantes (Layout com Chips)
}

export function EditableListSection({
  title,
  items,
  icon,
  emptyPlaceholder,
  addButtonText,
  onSave,
  isChipLayout = false,
}: EditableListSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editItems, setEditItems] = useState<string[]>(items);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setEditItems(items);
  }, [items]);

  const handleItemChange = (index: number, value: string) => {
    setEditItems((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleAddItem = () => {
    setEditItems((prev) => [...prev, '']);
  };

  const handleRemoveItem = (index: number) => {
    setEditItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setSaving(true);
    // Filtrar itens vazios antes de salvar
    const cleaned = editItems.map((i) => i.trim()).filter((i) => i !== '');
    const success = await onSave(cleaned);
    setSaving(false);
    if (success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditItems(items);
    setIsEditing(false);
  };

  return (
    <Box>
      {/* Cabeçalho da Seção */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {icon}
          <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
            {title}
          </Typography>
        </Box>
        {!isEditing ? (
          <IconButton
            size="small"
            onClick={() => setIsEditing(true)}
            sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
          >
            <EditIcon sx={{ fontSize: 18 }} />
          </IconButton>
        ) : (
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small" onClick={handleSave} disabled={saving} sx={{ color: 'success.main' }}>
              <CheckIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <IconButton size="small" onClick={handleCancel} disabled={saving} sx={{ color: 'error.main' }}>
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}
      </Box>

      {/* Conteúdo da Seção */}
      {isEditing ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {editItems.map((item, index) => (
            <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TextField
                fullWidth
                size="small"
                value={item}
                onChange={(e) => handleItemChange(index, e.target.value)}
                placeholder="Digite o item..."
              />
              <IconButton size="small" onClick={() => handleRemoveItem(index)} sx={{ color: 'text.secondary' }}>
                <DeleteIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Box>
          ))}
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAddItem}
            sx={{ alignSelf: 'flex-start', mt: 0.5 }}
          >
            {addButtonText}
          </Button>
        </Box>
      ) : items.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
          {emptyPlaceholder}
        </Typography>
      ) : isChipLayout ? (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {items.map((item, index) => (
            <Chip key={index} label={item} variant="outlined" color="primary" sx={{ borderRadius: '8px', fontWeight: 500 }} />
          ))}
        </Box>
      ) : (
        <List dense disablePadding>
          {items.map((item, index) => (
            <ListItem key={index} disableGutters sx={{ alignItems: 'flex-start' }}>
              <ListItemIcon sx={{ minWidth: 28, mt: 0.5 }}>
                <ArrowRightIcon sx={{ color: 'primary.main' }} />
              </ListItemIcon>
              <ListItemText
                primary={item}
                slotProps={{
                  primary: {
                    variant: 'body2',
                    sx: { color: 'text.secondary', fontWeight: 500 },
                  },
                }}
              />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
}
