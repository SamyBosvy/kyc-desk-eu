import {zodValidator,fallback} from '@tanstack/zod-adapter';
import {z} from 'zod';
import {stripSearchParams} from '@tanstack/react-router';
export const queueSchema=z.object({q:fallback(z.string(),'').default(''),status:fallback(z.string(),'').default(''),risk:fallback(z.string(),'').default(''),type:fallback(z.string(),'').default(''),analyst:fallback(z.string(),'').default(''),page:fallback(z.number(),1).default(1),sort:fallback(z.string(),'').default(''),dir:fallback(z.enum(['asc','desc']),'asc').default('asc'),group:fallback(z.coerce.number().int().min(0).max(1),0).default(0)});
export const queueSearch=zodValidator(queueSchema);
export const authSearch=zodValidator(z.object({setup:z.number().optional(),email:z.string().optional()}));
export const indexSearch=zodValidator(queueSchema.extend({setup:z.number().optional(),email:z.string().optional()}));
export const tabSearch=zodValidator(z.object({tab:fallback(z.string(),'summary').default('summary')}));

export const QUEUE_DEFAULTS={q:'',status:'',risk:'',type:'',analyst:'',page:1,sort:'',dir:'asc' as const,group:0};
export const queueStrip={middlewares:[stripSearchParams(QUEUE_DEFAULTS)]};
const indexSchema=queueSchema.extend({setup:z.number().optional(),email:z.string().optional()});
export const indexStrip={middlewares:[stripSearchParams<z.infer<typeof indexSchema>>(QUEUE_DEFAULTS)]};
