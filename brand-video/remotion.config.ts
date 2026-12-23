/**
 * Réglages du rendu Remotion.
 *
 * Note : ces options ne s'appliquent qu'à la ligne de commande et au Studio.
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);

// PNG plutôt que JPEG pour les frames intermédiaires : la vidéo est pleine de
// dégradés noirs très sombres, où le JPEG laisse des bandes bien visibles.
Config.setVideoImageFormat("png");

Config.setOverwriteOutput(true);

// Laisse aux photos le temps d'être décodées avant leur plan : sans cela, les
// coupes les plus rapides exportent parfois une frame vide.
Config.setDefaultPremountInSeconds(2);

// Qualité d'encodage. 18 est quasi sans perte ; au-delà de 23, le grain et les
// lignes de scan se transforment en bouillie une fois ré-encodés par TikTok.
Config.setCrf(18);
