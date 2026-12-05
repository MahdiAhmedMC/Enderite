import { world, system } from '@minecraft/server';
import { calculateArmorDamage } from './Armor';

const ARMOR_COMPONENT = 'enderite:better_armor';
const ARMOR_SLOTS = ['Head', 'Chest', 'Legs', 'Feet'];

class CustomArmorManager {
    constructor() {
        this.start();
    }

    start() {
        this.registerComponent();
        this.handleArmor();
        this.knockbackResistance();
    }

    registerComponent() {
        system.beforeEvents.startup.subscribe(event => {
            event.itemComponentRegistry.registerCustomComponent(
                ARMOR_COMPONENT,
                {}
            );
        });
    }

    getArmorStats(player) {
        const equippable = player.getComponent('equippable');

        let armor = 0;
        let toughness = 0;
        let knockbackResistance = 0;

        for (const slot of ARMOR_SLOTS) {
            const item = equippable?.getEquipment(slot);

            if (!item) continue;

            const params = item
                .getComponent(ARMOR_COMPONENT)
                ?.customComponentParameters?.params;

            const armorData = params?.armor_data;

            if (!armorData) continue;

            armor += armorData.armor ?? 0;
            toughness += armorData.toughness ?? 0;
            knockbackResistance +=
                armorData.knockback_resistance ?? 0;
        }

        return {
            armor,
            toughness,
            knockbackResistance
        };
    }

    handleArmor() {
        world.beforeEvents.entityHurt.subscribe(event => {
            const player = event.hurtEntity;

            if (
                !player?.isValid ||
                player.typeId !== 'minecraft:player'
            ) {
                return;
            }

            const stats = this.getArmorStats(player);

            if (stats.armor <= 0 && stats.toughness <= 0) {
                return;
            }

            const { armorDamage } = calculateArmorDamage(
                player,
                event.damageSource.cause,
                event.damage,
                stats.armor,
                stats.toughness,
                []
            );

            event.damage = armorDamage;
        });
    }

    knockbackResistance() {
        world.afterEvents.entityHurt.subscribe(event => {
            const player = event.hurtEntity;

            if (
                !player?.isValid ||
                player.typeId !== 'minecraft:player' ||
                !event.damageSource?.damagingEntity
            ) {
                return;
            }

            const { knockbackResistance } =
                this.getArmorStats(player);

            if (knockbackResistance <= 0) {
                return;
            }

            system.runTimeout(() => {
                if (!player.isValid) return;

                const velocity = player.getVelocity();

                const multiplier = Math.max(
                    0,
                    1 - knockbackResistance / 10
                );

                player.applyImpulse({
                    x: velocity.x * multiplier - velocity.x,
                    y: 0,
                    z: velocity.z * multiplier - velocity.z
                });
            }, 2);
        });
    }
}

new CustomArmorManager();