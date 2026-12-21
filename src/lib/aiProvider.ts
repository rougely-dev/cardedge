import { identifyCard, MatchResult } from '@/src/lib/ai';

/**
 * Vision identification entry point. The default implementation runs the
 * deterministic matcher over the listing text that accompanies an upload.
 * Swapping in a hosted vision model only requires implementing this contract
 * and registering it below.
 */
export interface VisionProvider {
  name: string;
  identify(imageUri: string, hint?: string): Promise<MatchResult>;
}

export const mockVisionProvider: VisionProvider = {
  name: 'heuristic-v1',
  async identify(imageUri: string, hint?: string): Promise<MatchResult> {
    const derived = hint ?? imageUri.split('/').pop() ?? '';
    return identifyCard(
      {
        title: derived.replace(/[_-]/g, ' '),
        description: 'Imported from camera roll',
        photoQuality: 'phone',
        hasFrontPhoto: true,
        hasBackPhoto: false,
      },
      hint
    );
  },
};

export let activeVisionProvider: VisionProvider = mockVisionProvider;

export function setVisionProvider(provider: VisionProvider) {
  activeVisionProvider = provider;
}

export function identifyFromPhoto(imageUri: string, hint?: string): Promise<MatchResult> {
  return activeVisionProvider.identify(imageUri, hint);
}
