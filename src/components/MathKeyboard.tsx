import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, TouchableWithoutFeedback, Modal } from 'react-native';

interface MathKeyboardProps {
  onInsert: (text: string, offset?: number) => void;
  onDelete: () => void;
  onClear: () => void;
  onLeft: () => void;
  onRight: () => void;
  activePopup: string | null;
  onPopupChange: (popupId: string | null) => void;
}

// Iconos visuales (Cuadrados punteados)
const DashedBox = ({ size = 14, style }: any) => (
  <View style={[{ width: size, height: size, borderWidth: 1, borderColor: '#9CA3AF', borderStyle: 'dashed', borderRadius: 2 }, style]} />
);

const FractionIcon = () => (
  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
    <DashedBox size={12} />
    <View style={{ width: 16, height: 1.5, backgroundColor: '#111827', marginVertical: 3 }} />
    <DashedBox size={12} />
  </View>
);

const RootIcon = () => (
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Text style={{ fontSize: 16, color: '#111827', marginRight: 1 }}>√</Text>
    <DashedBox size={14} />
  </View>
);

const RootNIcon = () => (
  <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
    <View style={{ marginTop: 2, marginRight: -2 }}><DashedBox size={8} /></View>
    <Text style={{ fontSize: 16, color: '#111827', marginRight: 1 }}>√</Text>
    <View style={{ marginTop: 6 }}><DashedBox size={14} /></View>
  </View>
);

const Power2Icon = () => (
  <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
    <View style={{ marginTop: 6 }}><DashedBox size={14} /></View>
    <Text style={{ fontSize: 10, color: '#111827', marginLeft: 1, marginTop: 2 }}>2</Text>
  </View>
);

const PowerNIcon = () => (
  <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
    <View style={{ marginTop: 6 }}><DashedBox size={14} /></View>
    <DashedBox size={8} style={{ marginLeft: 1, marginTop: 2 }} />
  </View>
);

const AbsIcon = () => (
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Text style={{ fontSize: 18, color: '#111827', marginRight: 3 }}>|</Text>
    <DashedBox size={14} />
    <Text style={{ fontSize: 18, color: '#111827', marginLeft: 3 }}>|</Text>
  </View>
);

const ParenthesesIcon = () => (
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Text style={{ fontSize: 18, color: '#111827', marginRight: 2 }}>(</Text>
    <DashedBox size={14} />
    <Text style={{ fontSize: 18, color: '#111827', marginLeft: 2 }}>)</Text>
  </View>
);

export const MathKeyboard: React.FC<MathKeyboardProps> = React.memo(({
  onInsert,
  onDelete,
  onClear,
  onLeft,
  onRight,
  activePopup,
  onPopupChange
}) => {

  const handlePress = (action: () => void) => {
    onPopupChange(null);
    action();
  };

  const handleLongPress = (popupId: string) => {
    onPopupChange(popupId);
  };

  const renderKey = (
    content: React.ReactNode | string, 
    action: (() => void) | null, 
    isNumber = false,
    longPressPopupId?: string,
    isSpecialOp = false
  ) => {
    const isPopupActive = activePopup === longPressPopupId;
    const isBlank = action === null;
    
    if (isBlank) {
       return <View style={[styles.keyWrapper, styles.numberBg]} />;
    }
    
    return (
      <View style={[styles.keyWrapper, isNumber ? styles.numberBg : styles.operatorBg]}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.key}
          onPress={() => action && handlePress(action)}
          onLongPress={longPressPopupId ? () => handleLongPress(longPressPopupId) : undefined}
          delayLongPress={300} // Tiempo para activar el menú
        >
          {typeof content === 'string' ? (
             <Text style={[styles.keyText, isSpecialOp && styles.specialOpText]}>{content}</Text>
          ) : content}

          {/* Indicador de menú (Punto Rojo) */}
          {longPressPopupId && (
            <View style={styles.redDot} />
          )}
        </TouchableOpacity>

      </View>
    );
  };

  // Cuadrícula Superior Especial + Cuadrícula 4x6
  return (
    <View>
      {/* Modal para popups (soluciona el problema de toques fuera del contenedor en Android) */}
      <Modal transparent visible={!!activePopup} onRequestClose={() => onPopupChange(null)} animationType="fade">
        <TouchableWithoutFeedback onPress={() => onPopupChange(null)}>
          <View style={styles.modalOverlay}>
            
            {activePopup === 'power' && (
              <View style={[styles.popupMenuModal, { bottom: 125, left: '2%' }]}>
                <TouchableOpacity style={styles.popupItem} onPress={() => handlePress(() => onInsert('^{2}', 4))}>
                  <Power2Icon />
                </TouchableOpacity>
                <TouchableOpacity style={styles.popupItem} onPress={() => handlePress(() => onInsert('^{}', 2))}>
                  <PowerNIcon />
                </TouchableOpacity>
              </View>
            )}

            {activePopup === 'root' && (
              <View style={[styles.popupMenuModal, { bottom: 240, left: '18%' }]}>
                <TouchableOpacity style={styles.popupItem} onPress={() => handlePress(() => onInsert('\\sqrt{}', 6))}>
                  <RootIcon />
                </TouchableOpacity>
                <TouchableOpacity style={styles.popupItem} onPress={() => handlePress(() => onInsert('\\sqrt[]{}', 6))}>
                  <RootNIcon />
                </TouchableOpacity>
              </View>
            )}

            {activePopup === 'parentheses' && (
              <View style={[styles.popupMenuModal, { bottom: 240, left: '2%' }]}>
                <TouchableOpacity style={styles.popupItem} onPress={() => handlePress(() => onInsert('('))}>
                  <Text style={{ fontSize: 22, color: '#111827', marginHorizontal: 8 }}>(</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.popupItem} onPress={() => handlePress(() => onInsert(')'))}>
                  <Text style={{ fontSize: 22, color: '#111827', marginHorizontal: 8 }}>)</Text>
                </TouchableOpacity>
              </View>
            )}

          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <View style={styles.keyboardContainer}>
          {/* Fila Especial Top */}
        <View style={styles.row}>
          {renderKey('C', onClear, false, undefined, true)}
          {renderKey('', null, true)}
          {renderKey('←', onLeft, false, undefined, true)}
          {renderKey('→', onRight, false, undefined, true)}
          {renderKey('', null, true)}
          {renderKey('⌫', onDelete, false, undefined, true)}
        </View>
        {/* Fila 1 */}
        <View style={styles.row}>
          {renderKey(<ParenthesesIcon />, () => onInsert('()', 1), false, 'parentheses')}
          {renderKey(<RootIcon />, () => onInsert('\\sqrt{}', 6), false, 'root')}
          {renderKey('7', () => onInsert('7'), true)}
          {renderKey('8', () => onInsert('8'), true)}
          {renderKey('9', () => onInsert('9'), true)}
          {renderKey('÷', () => onInsert('\\div '), false, undefined, true)}
        </View>
        {/* Fila 2 */}
        <View style={styles.row}>
          {renderKey(<FractionIcon />, () => onInsert('\\frac{}{}', 6))}
          {renderKey('x', () => onInsert('x'))}
          {renderKey('4', () => onInsert('4'), true)}
          {renderKey('5', () => onInsert('5'), true)}
          {renderKey('6', () => onInsert('6'), true)}
          {renderKey('×', () => onInsert('\\cdot '), false, undefined, true)}
        </View>
        {/* Fila 3 */}
        <View style={styles.row}>
          {renderKey(<Power2Icon />, () => onInsert('^{2}', 4), false, 'power')}
          {renderKey('y', () => onInsert('y'))}
          {renderKey('1', () => onInsert('1'), true)}
          {renderKey('2', () => onInsert('2'), true)}
          {renderKey('3', () => onInsert('3'), true)}
          {renderKey('-', () => onInsert('-'), false, undefined, true)}
        </View>
        {/* Fila 4 */}
        <View style={styles.row}>
          {renderKey(<AbsIcon />, () => onInsert('| |', 2))}
          {renderKey('z', () => onInsert('z'))}
          {renderKey('0', () => onInsert('0'), true)}
          {renderKey('.', () => onInsert('.'), true)}
          {renderKey('=', () => onInsert('='), false, undefined, true)}
          {renderKey('+', () => onInsert('+'), false, undefined, true)}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  keyboardContainer: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
    paddingBottom: 0, 
  },
  row: {
    flexDirection: 'row',
  },
  keyWrapper: {
    flex: 1,
    height: 58, 
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    zIndex: 1,
  },
  operatorBg: {
    backgroundColor: '#FFFFFF',
  },
  numberBg: {
    backgroundColor: '#F9FAFB', // Un poco más oscuro para números y vacíos
  },
  key: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: {
    fontSize: 22,
    color: '#111827',
    fontWeight: '400',
  },
  specialOpText: {
    fontSize: 20,
    color: '#374151',
  },
  redDot: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#EF4444',
  },
  popupMenuModal: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    flexDirection: 'row',
    padding: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  popupItem: {
    padding: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  }
});
