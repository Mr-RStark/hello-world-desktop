"""Generates build/icon.png (1024x1024) used for the Windows and macOS app icon."""

from PIL import Image, ImageDraw, ImageFont

SIZE = 1024
RADIUS = 228
TOP = (99, 102, 241)
BOTTOM = (14, 165, 233)
FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def diagonal_gradient(size, start, end):
    img = Image.new("RGB", (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            px[x, y] = tuple(round(start[i] + (end[i] - start[i]) * t) for i in range(3))
    return img


def main():
    gradient = diagonal_gradient(SIZE, TOP, BOTTOM)

    mask = Image.new("L", (SIZE, SIZE), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, SIZE - 1, SIZE - 1], RADIUS, fill=255)

    icon = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    icon.paste(gradient, (0, 0), mask)

    draw = ImageDraw.Draw(icon)
    font = ImageFont.truetype(FONT_PATH, 560)
    left, top, right, bottom = draw.textbbox((0, 0), "H", font=font)
    draw.text(
        ((SIZE - (right - left)) / 2 - left, (SIZE - (bottom - top)) / 2 - top - 12),
        "H",
        font=font,
        fill=(255, 255, 255, 240),
    )

    icon.save("build/icon.png")
    print("wrote build/icon.png")


if __name__ == "__main__":
    main()
