const ARMOR_CAUSES = new Set(["anvil", 'blockExplosion', "entityAttack", "entityExplosion", 'fire', 'maceSmash', 'piston', "projectile", 'ramAttack', "stalactite", "stalagmite", "suffocation", 'thorns']);
const PROTECTION_TYPES = {
  'protection': new Set(["anvil", "blockExplosion", "entityAttack", "entityExplosion", "fire", "fireTick", "maceSmash", "piston", "projectile", "ramAttack", "stalactite", "stalagmite", "suffocation", "thorns"]),
  'fire_protection': new Set(["fire", "fireTick"]),
  'blast_protection': new Set(['blockExplosion', "entityExplosion"]),
  'projectile_protection': new Set(["projectile"])
};
export const calculateArmorDamage = (_0x2d1b32, _0x25103a, _0x314e7a, _0x3a624e = 0x0, _0x1a17ce = 0x0, _0x58d7ca = []) => {
  const _0xe6c165 = _0x2d1b32.getComponent("equippable");
  const _0x12acd5 = _0xe6c165.totalArmor ?? 0x0;
  const _0xf6f035 = _0xe6c165.totalToughness ?? 0x0;
  const _0x301d3c = [];
  const _0x4d521f = ['Head', "Chest", 'Legs', "Feet"];
  for (const _0x2ee8e7 of _0x4d521f) {
    const _0x973dfa = _0xe6c165.getEquipment(_0x2ee8e7);
    if (!_0x973dfa) {
      continue;
    }
    const _0x4edc1f = _0x973dfa.getComponent('minecraft:enchantable');
    if (!_0x4edc1f) {
      continue;
    }
    for (const _0x1902b3 of _0x4edc1f.getEnchantments()) {
      _0x301d3c.push({
        'type': _0x1902b3.type.id,
        'level': _0x1902b3.level
      });
    }
  }
  function _0x396ce6(_0x20a109, _0x4201a6, _0x57d43f) {
    _0x4201a6 = Math.min(_0x4201a6, 0x1e);
    _0x57d43f = Math.min(_0x57d43f, 0x14);
    const _0x4a60b1 = Math.min(0x14, Math.max(_0x4201a6 / 0x5, _0x4201a6 - _0x20a109 / (0x2 + _0x57d43f / 0x4)));
    return _0x20a109 * (0x1 - _0x4a60b1 / 0x19);
  }
  function _0x5af1d5(_0x3caf2a, _0x873696) {
    let _0x53355d = 0x0;
    for (const _0x184890 of _0x873696) {
      const _0x349ba5 = _0x184890.type;
      const _0x2d951e = _0x184890.level;
      if (!_0x349ba5 || !_0x2d951e) {
        continue;
      }
      const _0x5f44bc = PROTECTION_TYPES[_0x349ba5];
      if (!_0x5f44bc?.["has"](_0x3caf2a)) {
        continue;
      }
      switch (_0x349ba5) {
        case 'protection':
          _0x53355d += _0x2d951e;
          break;
        case "fire_protection":
        case "blast_protection":
        case 'projectile_protection':
          _0x53355d += _0x2d951e * 0x2;
          break;
      }
    }
    return Math.min(_0x53355d, 0x14);
  }
  const _0x37bf88 = _0x5af1d5(_0x25103a, _0x301d3c);
  function _0x44fcda(_0x1e4c02) {
    let _0x130294 = _0x1e4c02;
    if (ARMOR_CAUSES.has(_0x25103a)) {
      _0x130294 = _0x396ce6(_0x130294, _0x12acd5, _0xf6f035);
    }
    _0x130294 = _0x130294 * (0x1 - _0x37bf88 / 0x19);
    return _0x130294;
  }
  let _0x7552ea = _0x314e7a;
  for (let _0x292d6a = 0x0; _0x292d6a < 0xf; _0x292d6a++) {
    const _0x1ff135 = _0x44fcda(_0x7552ea);
    if (_0x1ff135 <= 0x0) {
      break;
    }
    const _0x3d2425 = _0x314e7a / _0x1ff135;
    _0x7552ea *= _0x3d2425;
  }
  const _0xb4c263 = Math.max(_0x7552ea, 0x0);
  let _0x2d65fc = _0xb4c263;
  if (ARMOR_CAUSES.has(_0x25103a)) {
    _0x2d65fc = _0x396ce6(_0x2d65fc, _0x12acd5 + _0x3a624e, _0xf6f035 + _0x1a17ce);
  }
  const _0x40c062 = _0x5af1d5(_0x25103a, [..._0x301d3c, ..._0x58d7ca]);
  _0x2d65fc = _0x2d65fc * (0x1 - _0x40c062 / 0x19);
  return {
    'armorDamage': Number.isFinite(_0x2d65fc) ? Math.max(_0x2d65fc, 0x0) : 0x0,
    'baseDamage': _0xb4c263
  };
};