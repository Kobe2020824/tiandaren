import type { SiteSection } from "@/lib/types";

type PublishedSiteProps = {
  sections: SiteSection[];
  editable?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
};

export function PublishedSite({ sections, editable = false, selectedId, onSelect }: PublishedSiteProps) {
  return (
    <>
      {sections.map((section) => (
        <section className={`section ${section.className}`} key={section.id}>
          {section.blocks.map((block) => {
            const className = `editable ${block.className} ${selectedId === block.id ? "selected" : ""}`.trim();
            const style = {
              fontSize: `${block.styles.fontSize}px`,
              color: block.styles.color,
              backgroundColor: block.styles.background,
              borderRadius: `${block.styles.radius}px`,
            };
            const handleClick = (event: React.MouseEvent) => {
              if (!editable) return;
              event.stopPropagation();
              onSelect?.(block.id);
            };

            if (block.type === "image") {
              return <img alt="" className={className} key={block.id} src={block.content} style={style} onClick={handleClick} />;
            }

            if (block.type === "button") {
              return (
                <button className={className} key={block.id} style={style} onClick={handleClick}>
                  {block.content}
                </button>
              );
            }

            if (block.type === "heading") {
              return (
                <h2 className={className} key={block.id} style={style} onClick={handleClick}>
                  {block.content}
                </h2>
              );
            }

            return (
              <p className={className} key={block.id} style={style} onClick={handleClick}>
                {block.content}
              </p>
            );
          })}
        </section>
      ))}
    </>
  );
}
